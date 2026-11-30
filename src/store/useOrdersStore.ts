"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Order, OrderStatus } from "@/types";
import { repository } from "@/lib/repository";

interface OrdersState {
  orders: Order[];
  createOrder: (
    order: Omit<Order, "id" | "orderNumber" | "createdAt" | "status">
  ) => Order;
  updateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    paid?: boolean,
    localOnly?: boolean
  ) => void;
  setOrderCardDetails: (
    orderId: string,
    cardBrand?: string,
    cardLast4?: string,
    cardExpMonth?: number,
    cardExpYear?: number
  ) => void;
  mergeRemoteOrders: (remoteOrders: Order[]) => void;
}

const SEED_ORDERS: Order[] = [
  {
    id: "ord-seed-1",
    orderNumber: "ORD-2026-4108",
    userId: "usr-cust-1",
    customerName: "Mateo Rivera",
    customerEmail: "cliente@nomahome.us",
    shippingAddress: {
      label: "Casa",
      recipientName: "Mateo Rivera",
      street: "Calle Colima 224, Roma Norte",
      city: "Ciudad de México",
      state: "CDMX",
      postalCode: "06700",
      country: "México",
      phone: "+52 55 8392 1400",
    },
    paymentMethod: "CARD",
    items: [
      {
        productId: "prod-01",
        variantId: "v-01-a",
        productName: {
          es: "Sofá Modular Valencia Lino",
          en: "Valencia Linen Modular Sofa",
        },
        variantName: { es: "Lino Arena", en: "Sand Linen" },
        image:
          "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=85",
        price: 1890,
        quantity: 1,
      },
      {
        productId: "prod-18",
        variantId: "v-18-a",
        productName: {
          es: "Lámpara de Pie Arco Travertino",
          en: "Travertine Arc Floor Lamp",
        },
        variantName: { es: "Latón Envejecido", en: "Aged Brass" },
        image:
          "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=85",
        price: 420,
        quantity: 1,
      },
    ],
    subtotal: 2310,
    discount: 231,
    shipping: 0,
    total: 2079,
    couponCode: "HOGAR10",
    status: "SHIPPED",
    createdAt: "2026-11-18T16:40:00Z",
  },
  {
    id: "ord-seed-2",
    orderNumber: "ORD-2026-3892",
    userId: "usr-cust-1",
    customerName: "Mateo Rivera",
    customerEmail: "cliente@nomahome.us",
    shippingAddress: {
      label: "Casa",
      recipientName: "Mateo Rivera",
      street: "Calle Colima 224, Roma Norte",
      city: "Ciudad de México",
      state: "CDMX",
      postalCode: "06700",
      country: "México",
      phone: "+52 55 8392 1400",
    },
    paymentMethod: "TRANSFER",
    items: [
      {
        productId: "prod-03",
        variantId: "v-03-a",
        productName: {
          es: "Mesa de Centro Travertino Roma",
          en: "Roma Travertine Coffee Table",
        },
        variantName: { es: "Travertino Crema", en: "Cream Travertine" },
        image:
          "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85",
        price: 890,
        quantity: 1,
      },
    ],
    subtotal: 890,
    discount: 0,
    shipping: 85,
    total: 975,
    status: "DELIVERED",
    createdAt: "2026-10-25T11:20:00Z",
  },
];

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      orders: SEED_ORDERS,
      createOrder: (payload) => {
        const randomDigits = Math.floor(1000 + Math.random() * 9000);
        const newOrder: Order = {
          ...payload,
          id: `ord-${Date.now()}`,
          orderNumber: `ORD-2026-${randomDigits}`,
          status: "PENDING",
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ orders: [newOrder, ...state.orders] }));
        void repository.createOrder(newOrder);
        return newOrder;
      },
      updateOrderStatus: (orderId, status, paid = false, localOnly = false) => {
        if (!localOnly) {
          void repository.updateOrderStatus(orderId, status, paid);
        }
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId ? { ...o, status } : o
          ),
        }));
      },
      setOrderCardDetails: (
        orderId,
        cardBrand,
        cardLast4,
        cardExpMonth,
        cardExpYear
      ) => {
        if (!cardBrand && !cardLast4 && !cardExpMonth && !cardExpYear) return;
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId
              ? { ...o, cardBrand, cardLast4, cardExpMonth, cardExpYear }
              : o
          ),
        }));
      },
      mergeRemoteOrders: (remoteOrders) => {
        if (remoteOrders.length === 0) return;
        set((state) => {
          const map = new Map<string, Order>();
          for (const o of state.orders) map.set(o.id, o);
          for (const ro of remoteOrders) map.set(ro.id, ro);
          const merged = Array.from(map.values()).sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          return { orders: merged };
        });
      },
    }),
    {
      name: "noma-orders",
    }
  )
);
