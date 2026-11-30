"use client";

import React, { useState } from "react";
import { Plus, Shield, Lock, Unlock } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { useAuthStore } from "@/store/useAuthStore";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import type { UserRole } from "@/types";

export function AdminUsers() {
  const { locale, t } = useTranslation();
  const accounts = useAuthStore((s) => s.accounts);
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const updateUserRole = useAuthStore((s) => s.updateUserRole);
  const toggleBlockUser = useAuthStore((s) => s.toggleBlockUser);
  const createUserByAdmin = useAuthStore((s) => s.createUserByAdmin);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("CUSTOMER");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = createUserByAdmin({ email, password, fullName, role });
    if (!res.ok) {
      setErrorMsg(t.auth.emailExists);
      return;
    }
    setFullName("");
    setEmail("");
    setPassword("");
  };

  return (
    <div className="space-y-6">
      {/* Manual User Creation (Zero-Email) */}
      <form
        onSubmit={handleCreate}
        className="rounded-3xl border border-[#E7E2DA] bg-white p-5 sm:p-6"
      >
        <h3 className="font-serif text-lg font-medium text-[#1C1917]">
          {locale === "es"
            ? "Crear Usuario Manualmente (Sin envío de correo)"
            : "Create User Manually (Zero-Email)"}
        </h3>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Input
            placeholder={t.auth.fullName}
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <Input
            placeholder={t.auth.email}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            placeholder={t.auth.password}
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-3 text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
          >
            <option value="CUSTOMER">CUSTOMER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
          <Button type="submit" variant="terracotta" size="md">
            <Plus className="h-4 w-4" />
            {t.admin.save}
          </Button>
        </div>
        {errorMsg && (
          <p className="mt-2 text-xs text-rose-600">{errorMsg}</p>
        )}
      </form>

      {/* Users Table */}
      <div className="overflow-x-auto rounded-3xl border border-[#E7E2DA] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E7E2DA] bg-[#F3EFE9]/70 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
            <tr>
              <th className="px-5 py-4">{t.auth.fullName}</th>
              <th className="px-5 py-4">{t.auth.email}</th>
              <th className="px-5 py-4">{t.admin.role}</th>
              <th className="px-5 py-4">{t.admin.status}</th>
              <th className="px-5 py-4 text-right">{locale === "es" ? "Acciones" : "Actions"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E2DA]/70">
            {accounts.map((acc) => {
              const isSelf = acc.id === currentUserId;
              return (
                <tr key={acc.id} className="hover:bg-[#FAF8F5]/70">
                  <td className="px-5 py-4 font-medium text-[#1C1917]">
                    {acc.fullName}
                  </td>
                  <td className="px-5 py-4 text-xs text-[#78716C]">
                    {acc.email}
                  </td>
                  <td className="px-5 py-4">
                    <Badge
                      variant={acc.role === "ADMIN" ? "terracotta" : "outline"}
                    >
                      {acc.role}
                    </Badge>
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={acc.blocked ? "danger" : "success"}>
                      {acc.blocked
                        ? locale === "es"
                          ? "Bloqueado"
                          : "Blocked"
                        : locale === "es"
                          ? "Activo"
                          : "Active"}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() =>
                          updateUserRole(
                            acc.id,
                            acc.role === "ADMIN" ? "CUSTOMER" : "ADMIN"
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-[#E7E2DA] px-3 py-1 text-xs font-medium text-[#1C1917] hover:border-[#C67D53] disabled:opacity-40 cursor-pointer"
                      >
                        <Shield className="h-3 w-3 text-[#C67D53]" />
                        {acc.role === "ADMIN" ? "→ CUSTOMER" : "→ ADMIN"}
                      </button>

                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => toggleBlockUser(acc.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E7E2DA] px-3 py-1 text-xs font-medium text-[#1C1917] hover:border-rose-400 disabled:opacity-40 cursor-pointer"
                      >
                        {acc.blocked ? (
                          <>
                            <Unlock className="h-3 w-3 text-emerald-700" />
                            {t.admin.unblock}
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3 text-rose-600" />
                            {t.admin.block}
                          </>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
