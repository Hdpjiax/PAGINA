"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Package,
  User as UserIcon,
  MapPin,
  Heart,
  LogOut,
  Shield,
} from "lucide-react";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AccountOrders } from "@/components/account/AccountOrders";
import { AccountProfile } from "@/components/account/AccountProfile";
import { AccountAddresses } from "@/components/account/AccountAddresses";
import { AccountWishlist } from "@/components/account/AccountWishlist";
import { useHydrated } from "@/hooks/useHydrated";
import { useTranslation } from "@/i18n/useTranslation";
import { useAuthStore } from "@/store/useAuthStore";
import { useOrdersStore } from "@/store/useOrdersStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useUIStore } from "@/store/useUIStore";
import { cn } from "@/lib/utils";

type AccountTab = "orders" | "profile" | "addresses" | "wishlist";

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#C67D53] border-t-transparent" />
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}

function AccountContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as AccountTab) || "orders";

  const { locale, t } = useTranslation();
  const mounted = useHydrated();
  const accounts = useAuthStore((s) => s.accounts);
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const logout = useAuthStore((s) => s.logout);
  const orders = useOrdersStore((s) => s.orders);
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const products = useCatalogStore((s) => s.products);
  const openAuth = useUIStore((s) => s.openAuth);

  const [activeTab, setActiveTab] = useState<AccountTab>(
    ["orders", "profile", "addresses", "wishlist"].includes(initialTab)
      ? initialTab
      : "orders"
  );

  const currentUser = accounts.find((a) => a.id === currentUserId) ?? null;

  const userOrders = useMemo(() => {
    if (!currentUser) return [];
    return orders.filter(
      (o) =>
        o.userId === currentUser.id ||
        o.customerEmail.toLowerCase() === currentUser.email.toLowerCase()
    );
  }, [orders, currentUser]);

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds]
  );

  const tabs: { id: AccountTab; label: string; icon: React.ElementType }[] = [
    { id: "orders", label: t.account.orders, icon: Package },
    { id: "profile", label: t.account.profile, icon: UserIcon },
    { id: "addresses", label: t.account.addresses, icon: MapPin },
    { id: "wishlist", label: t.account.wishlist, icon: Heart },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar overHero={false} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-32 pb-20 sm:px-6 lg:px-8">
        {!mounted ? null : !currentUser ? (
          <div className="mx-auto max-w-md rounded-3xl border border-[#E7E2DA] bg-white p-8 sm:p-10 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F3EFE9] text-[#C67D53]">
              <UserIcon className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-serif text-2xl sm:text-3xl font-medium text-[#1C1917]">
              {t.account.title}
            </h1>
            <p className="mt-2 text-sm text-[#78716C]">
              {locale === "es"
                ? "Inicia sesión para consultar tus pedidos, direcciones y lista de deseos."
                : "Sign in to view your orders, saved addresses, and wishlist."}
            </p>
            <Button
              variant="primary"
              size="lg"
              onClick={openAuth}
              className="mt-6 w-full"
            >
              {t.auth.signInBtn}
            </Button>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-4 border-b border-[#E7E2DA] pb-8 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1917]">
                    {currentUser.fullName}
                  </h1>
                  <Badge
                    variant={
                      currentUser.role === "ADMIN" ? "terracotta" : "outline"
                    }
                  >
                    {currentUser.role}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-[#78716C]">{currentUser.email}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {currentUser.role === "ADMIN" && (
                  <Link href="/admin">
                    <Button variant="terracotta" size="sm">
                      <Shield className="h-3.5 w-3.5" />
                      {t.admin.title}
                    </Button>
                  </Link>
                )}
                <Button variant="outline" size="sm" onClick={logout}>
                  <LogOut className="h-3.5 w-3.5" />
                  {t.auth.logout}
                </Button>
              </div>
            </div>

            <div className="mt-8 overflow-x-auto pb-2">
              <div className="inline-flex min-w-max items-center gap-1.5 rounded-full border border-[#E7E2DA] bg-[#F3EFE9]/80 p-1.5">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "relative z-10 flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer",
                        active
                          ? "text-[#FAF8F5]"
                          : "text-[#78716C] hover:text-[#1C1917]"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="account-active-tab"
                          transition={{
                            duration: 0.3,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="absolute inset-0 -z-10 rounded-full bg-[#1C1917]"
                        />
                      )}
                      <Icon className="h-3.5 w-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="mt-8"
              >
                {activeTab === "orders" && (
                  <AccountOrders orders={userOrders} />
                )}
                {activeTab === "profile" && (
                  <AccountProfile key={currentUser.id} user={currentUser} />
                )}
                {activeTab === "addresses" && (
                  <AccountAddresses user={currentUser} />
                )}
                {activeTab === "wishlist" && (
                  <AccountWishlist products={wishlistProducts} />
                )}
              </motion.div>
            </AnimatePresence>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
