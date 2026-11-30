"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  Users,
  Megaphone,
  MessageSquareQuote,
  ArrowLeft,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldAlert,
  LogOut,
} from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";
import { AdminOverview } from "@/components/admin/AdminOverview";
import { AdminProducts } from "@/components/admin/AdminProducts";
import { AdminCategories } from "@/components/admin/AdminCategories";
import { AdminOrders } from "@/components/admin/AdminOrders";
import { AdminUsers } from "@/components/admin/AdminUsers";
import { AdminPromotions } from "@/components/admin/AdminPromotions";
import { AdminReviews } from "@/components/admin/AdminReviews";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type AdminSection =
  | "overview"
  | "products"
  | "categories"
  | "promotions"
  | "reviews"
  | "orders"
  | "users";

export default function AdminStudioPage() {
  const { locale, setLocale, t } = useTranslation();
  const accounts = useAuthStore((s) => s.accounts);
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const logout = useAuthStore((s) => s.logout);
  const openAuth = useUIStore((s) => s.openAuth);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const [section, setSection] = useState<AdminSection>("overview");
  const [collapsed, setCollapsed] = useState(false);

  const currentUser = accounts.find((a) => a.id === currentUserId) ?? null;
  const isAdmin = mounted && currentUser?.role === "ADMIN";

  const navItems: {
    id: AdminSection;
    label: string;
    icon: React.ElementType;
  }[] = [
    { id: "overview", label: t.admin.overview, icon: LayoutDashboard },
    { id: "products", label: t.admin.products, icon: Package },
    { id: "categories", label: t.admin.categories, icon: Tags },
    {
      id: "promotions",
      label: locale === "es" ? "Promociones" : "Promotions",
      icon: Megaphone,
    },
    {
      id: "reviews",
      label: locale === "es" ? "Reseñas" : "Reviews",
      icon: MessageSquareQuote,
    },
    { id: "orders", label: t.admin.orders, icon: ShoppingBag },
    { id: "users", label: t.admin.users, icon: Users },
  ];

  if (!mounted) {
    return <div className="min-h-screen bg-[#FAF8F5]" />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-[#E7E2DA] bg-white p-8 sm:p-10 text-center shadow-lg">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#C67D53]/15 text-[#C67D53]">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-serif text-2xl sm:text-3xl font-medium text-[#1C1917]">
            {t.admin.title}
          </h1>
          <p className="mt-2 text-sm text-[#78716C]">
            {locale === "es"
              ? "Acceso exclusivo para administradores. Inicia sesión con una cuenta ADMIN (ej. admin@nomahome.us / Admin1234!)."
              : "Restricted to administrators. Sign in with an ADMIN account (e.g. admin@nomahome.us / Admin1234!)."}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Button variant="terracotta" size="lg" onClick={openAuth}>
              {t.auth.signInBtn}
            </Button>
            <Link href="/">
              <Button variant="outline" size="md" className="w-full">
                <ArrowLeft className="h-4 w-4" />
                {t.admin.backToStore}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#FAF8F5] text-[#1C1917]">
      {/* Collapsible Sidebar */}
      <aside
        className={cn(
          "sticky top-0 h-screen flex flex-col justify-between border-r border-[#E7E2DA] bg-[#1C1917] text-[#FAF8F5] transition-all duration-300 shrink-0",
          collapsed ? "w-20" : "w-64"
        )}
      >
        <div>
          <div className="flex h-18 items-center justify-between border-b border-white/10 px-4">
            {!collapsed && (
              <span className="font-serif text-base font-semibold tracking-[0.14em] uppercase">
                {t.admin.title}
              </span>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="rounded-full p-2 text-[#E7E2DA]/80 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          </div>

          <nav className="mt-6 space-y-1.5 px-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={cn(
                    "relative z-10 flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer",
                    active
                      ? "text-[#FAF8F5]"
                      : "text-[#E7E2DA]/75 hover:bg-white/10 hover:text-white"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-active-nav"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-0 -z-10 rounded-xl bg-[#C67D53]"
                    />
                  )}
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-white/10 p-3 space-y-1.5">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#E7E2DA]/80 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{t.admin.backToStore}</span>}
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium text-rose-300 hover:bg-white/10 cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{t.auth.logout}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex h-18 items-center justify-between border-b border-[#E7E2DA] bg-white/80 px-6 backdrop-blur-md">
          <h1 className="font-serif text-xl sm:text-2xl font-medium text-[#1C1917]">
            {navItems.find((i) => i.id === section)?.label}
          </h1>

          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-full border border-[#E7E2DA] bg-[#F3EFE9] p-0.5 text-[11px] font-semibold">
              {(["es", "en"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLocale(lang)}
                  className={cn(
                    "rounded-full px-2.5 py-1 uppercase cursor-pointer transition-colors",
                    locale === lang
                      ? "bg-[#C67D53] text-[#FAF8F5]"
                      : "text-[#78716C]"
                  )}
                >
                  {lang}
                </button>
              ))}
            </div>

            <span className="hidden sm:inline text-xs font-medium text-[#78716C]">
              {currentUser.fullName}
            </span>
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-8 overflow-y-auto">
          {section === "overview" && <AdminOverview />}
          {section === "products" && <AdminProducts />}
          {section === "categories" && <AdminCategories />}
          {section === "promotions" && <AdminPromotions />}
          {section === "reviews" && <AdminReviews />}
          {section === "orders" && <AdminOrders />}
          {section === "users" && <AdminUsers />}
        </main>
      </div>
    </div>
  );
}
