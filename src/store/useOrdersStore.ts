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
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
}

const SEED_ORDERS: Order[] = [
  {
    id: "ord-seed-1",
    orderNumber: "ORD-2026-4108",
    userId: "usr-cust-1",
    customerName: "Mateo Rivera",
    customerEmail: "cliente@atelierhome.com",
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
    customerEmail: "cliente@atelierhome.com",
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
      updateOrderStatus: (orderId, status) => {
        void repository.updateOrderStatus(orderId, status);
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId ? { ...o, status } : o
          ),
        }));
      },
    }),
    {
      name: "atelier-orders",
    }
  )
);
