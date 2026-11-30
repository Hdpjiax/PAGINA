"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Address, User, UserRole } from "@/types";
import { repository } from "@/lib/repository";

export interface StoredAccount extends User {
  password: string;
  addresses: Address[];
}

interface AuthState {
  accounts: StoredAccount[];
  currentUserId: string | null;
  login: (email: string, password: string) => { ok: boolean; error?: "invalid" | "blocked" };
  register: (
    email: string,
    password: string,
    fullName: string,
    phone?: string
  ) => { ok: boolean; error?: "exists" };
  logout: () => void;
  updateProfile: (updates: { fullName?: string; phone?: string }) => void;
  changePassword: (newPassword: string) => void;
  addAddress: (address: Omit<Address, "id">) => void;
  updateAddress: (id: string, updates: Partial<Address>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  // Admin actions
  updateUserRole: (userId: string, role: UserRole) => void;
  toggleBlockUser: (userId: string) => void;
  createUserByAdmin: (payload: {
    email: string;
    password: string;
    fullName: string;
    role: UserRole;
  }) => { ok: boolean; error?: "exists" };
}

const SEED_ACCOUNTS: StoredAccount[] = [
  {
    id: "usr-admin-1",
    email: "admin@atelierhome.com",
    password: "Admin1234!",
    fullName: "Elena Vance",
    phone: "+52 55 4120 8800",
    role: "ADMIN",
    blocked: false,
    createdAt: "2026-01-15T10:00:00Z",
    addresses: [
      {
        id: "addr-admin-1",
        label: "Atelier Studio",
        recipientName: "Elena Vance",
        street: "Av. Presidente Masaryk 410, Polanco",
        city: "Ciudad de México",
        state: "CDMX",
        postalCode: "11560",
        country: "México",
        phone: "+52 55 4120 8800",
        isDefault: true,
      },
    ],
  },
  {
    id: "usr-cust-1",
    email: "cliente@atelierhome.com",
    password: "Cliente1234!",
    fullName: "Mateo Rivera",
    phone: "+52 55 8392 1400",
    role: "CUSTOMER",
    blocked: false,
    createdAt: "2026-03-10T14:30:00Z",
    addresses: [
      {
        id: "addr-cust-1",
        label: "Casa",
        recipientName: "Mateo Rivera",
        street: "Calle Colima 224, Roma Norte",
        city: "Ciudad de México",
        state: "CDMX",
        postalCode: "06700",
        country: "México",
        phone: "+52 55 8392 1400",
        isDefault: true,
      },
    ],
  },
];

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accounts: SEED_ACCOUNTS,
      currentUserId: null,

      login: (email, password) => {
        const normalized = email.trim().toLowerCase();
        const found = get().accounts.find(
          (a) => a.email.toLowerCase() === normalized && a.password === password
        );
        if (!found) return { ok: false, error: "invalid" };
        if (found.blocked) return { ok: false, error: "blocked" };
        set({ currentUserId: found.id });
        return { ok: true };
      },

      register: (email, password, fullName, phone) => {
        const normalized = email.trim().toLowerCase();
        const exists = get().accounts.some(
          (a) => a.email.toLowerCase() === normalized
        );
        if (exists) return { ok: false, error: "exists" };

        const newAccount: StoredAccount = {
          id: `usr-${Date.now()}`,
          email: normalized,
          password,
          fullName: fullName.trim(),
          phone: phone?.trim() || undefined,
          role: "CUSTOMER",
          blocked: false,
          createdAt: new Date().toISOString(),
          addresses: [],
        };

        set((state) => ({
          accounts: [newAccount, ...state.accounts],
          currentUserId: newAccount.id, // Instant sign-in, zero email verification
        }));
        void repository.upsertProfile(newAccount);
        return { ok: true };
      },

      logout: () => set({ currentUserId: null }),

      updateProfile: (updates) =>
        set((state) => ({
          accounts: state.accounts.map((acc) =>
            acc.id === state.currentUserId ? { ...acc, ...updates } : acc
          ),
        })),

      changePassword: (newPassword) =>
        set((state) => ({
          accounts: state.accounts.map((acc) =>
            acc.id === state.currentUserId
              ? { ...acc, password: newPassword }
              : acc
          ),
        })),

      addAddress: (address) =>
        set((state) => ({
          accounts: state.accounts.map((acc) => {
            if (acc.id !== state.currentUserId) return acc;
            const newAddr: Address = {
              ...address,
              id: `addr-${Date.now()}`,
              isDefault: acc.addresses.length === 0 ? true : address.isDefault,
            };
            const updatedList = newAddr.isDefault
              ? acc.addresses.map((a) => ({ ...a, isDefault: false }))
              : acc.addresses;
            return { ...acc, addresses: [...updatedList, newAddr] };
          }),
        })),

      updateAddress: (id, updates) =>
        set((state) => ({
          accounts: state.accounts.map((acc) => {
            if (acc.id !== state.currentUserId) return acc;
            return {
              ...acc,
              addresses: acc.addresses.map((a) =>
                a.id === id ? { ...a, ...updates } : a
              ),
            };
          }),
        })),

      deleteAddress: (id) =>
        set((state) => ({
          accounts: state.accounts.map((acc) => {
            if (acc.id !== state.currentUserId) return acc;
            const remaining = acc.addresses.filter((a) => a.id !== id);
            if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
              remaining[0] = { ...remaining[0], isDefault: true };
            }
            return { ...acc, addresses: remaining };
          }),
        })),

      setDefaultAddress: (id) =>
        set((state) => ({
          accounts: state.accounts.map((acc) => {
            if (acc.id !== state.currentUserId) return acc;
            return {
              ...acc,
              addresses: acc.addresses.map((a) => ({
                ...a,
                isDefault: a.id === id,
              })),
            };
          }),
        })),

      updateUserRole: (userId, role) => {
        void repository.updateProfileRole(userId, role);
        set((state) => ({
          accounts: state.accounts.map((acc) =>
            acc.id === userId ? { ...acc, role } : acc
          ),
        }));
      },

      toggleBlockUser: (userId) =>
        set((state) => {
          const next = state.accounts.map((acc) =>
            acc.id === userId ? { ...acc, blocked: !acc.blocked } : acc
          );
          const target = next.find((acc) => acc.id === userId);
          if (target) {
            void repository.updateProfileBlocked(userId, Boolean(target.blocked));
          }
          return { accounts: next };
        }),

      createUserByAdmin: ({ email, password, fullName, role }) => {
        const normalized = email.trim().toLowerCase();
        const exists = get().accounts.some(
          (a) => a.email.toLowerCase() === normalized
        );
        if (exists) return { ok: false, error: "exists" };
        const newAccount: StoredAccount = {
          id: `usr-${Date.now()}`,
          email: normalized,
          password,
          fullName: fullName.trim(),
          role,
          blocked: false,
          createdAt: new Date().toISOString(),
          addresses: [],
        };
        set((state) => ({ accounts: [newAccount, ...state.accounts] }));
        return { ok: true };
      },
    }),
    {
      name: "atelier-auth",
    }
  )
);
