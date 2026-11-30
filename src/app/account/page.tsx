"use client";

import React, { Suspense, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Package,
  User as UserIcon,
  MapPin,
  Heart,
  LogOut,
  RotateCcw,
  Plus,
  Trash2,
  Check,
  Shield,
  ShoppingBag,
} from "lucide-react";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { useTranslation } from "@/i18n/useTranslation";
import { useAuthStore } from "@/store/useAuthStore";
import { useOrdersStore } from "@/store/useOrdersStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { cn, formatPrice } from "@/lib/utils";
import type { OrderStatus } from "@/types";

type AccountTab = "orders" | "profile" | "addresses" | "wishlist";

const ORDER_STEPS: OrderStatus[] = [
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
];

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

  const { locale, t, localize } = useTranslation();
  const accounts = useAuthStore((s) => s.accounts);
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const logout = useAuthStore((s) => s.logout);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const changePassword = useAuthStore((s) => s.changePassword);
  const addAddress = useAuthStore((s) => s.addAddress);
  const deleteAddress = useAuthStore((s) => s.deleteAddress);
  const setDefaultAddress = useAuthStore((s) => s.setDefaultAddress);

  const orders = useOrdersStore((s) => s.orders);
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const products = useCatalogStore((s) => s.products);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUIStore((s) => s.openCart);
  const openAuth = useUIStore((s) => s.openAuth);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const [activeTab, setActiveTab] = useState<AccountTab>(
    ["orders", "profile", "addresses", "wishlist"].includes(initialTab)
      ? initialTab
      : "orders"
  );

  const currentUser = accounts.find((a) => a.id === currentUserId) ?? null;

  // Profile state
  const [fullName, setFullName] = useState(currentUser?.fullName ?? "");
  const [phone, setPhone] = useState(currentUser?.phone ?? "");
  const [newPassword, setNewPassword] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);

  // New Address state
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState("Casa");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrPostal, setAddrPostal] = useState("");
  const [addrCountry, setAddrCountry] = useState("México");
  const [addrPhone, setAddrPhone] = useState("");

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

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName: fullName.trim() || currentUser?.fullName,
      phone: phone.trim(),
    });
    if (newPassword.trim().length >= 6) {
      changePassword(newPassword.trim());
      setNewPassword("");
    }
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !addrStreet.trim()) return;
    addAddress({
      label: addrLabel.trim() || "Casa",
      recipientName: currentUser.fullName,
      street: addrStreet.trim(),
      city: addrCity.trim(),
      state: addrState.trim(),
      postalCode: addrPostal.trim(),
      country: addrCountry.trim(),
      phone: addrPhone.trim() || currentUser.phone || "",
      isDefault: currentUser.addresses.length === 0,
    });
    setShowAddrForm(false);
    setAddrStreet("");
    setAddrCity("");
    setAddrState("");
    setAddrPostal("");
    setAddrPhone("");
  };

  const handleReorder = (orderId: string) => {
    const order = userOrders.find((o) => o.id === orderId);
    if (!order) return;
    for (const item of order.items) {
      addItem(item.productId, item.variantId, item.quantity);
    }
    openCart();
  };

  const tabs: { id: AccountTab; label: string; icon: React.ElementType }[] = [
    { id: "orders", label: t.account.orders, icon: Package },
    { id: "profile", label: t.account.profile, icon: UserIcon },
    { id: "addresses", label: t.account.addresses, icon: MapPin },
    { id: "wishlist", label: t.account.wishlist, icon: Heart },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar overHero={false} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-28 pb-20 sm:px-6 lg:px-8">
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
            {/* Account Header */}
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

            {/* Animated Tabs */}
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
                            type: "spring",
                            stiffness: 420,
                            damping: 32,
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

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="mt-8"
              >
                {/* === ORDERS TAB === */}
                {activeTab === "orders" && (
                  <div className="space-y-6">
                    {userOrders.length === 0 ? (
                      <div className="rounded-3xl border border-[#E7E2DA] bg-white p-12 text-center">
                        <Package className="mx-auto h-8 w-8 text-[#C67D53]" />
                        <p className="mt-3 font-serif text-xl text-[#1C1917]">
                          {locale === "es"
                            ? "Aún no tienes pedidos registrados."
                            : "You have no orders yet."}
                        </p>
                        <Link href="/" className="mt-5 inline-block">
                          <Button variant="primary" size="md">
                            {t.cart.exploreBtn}
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      userOrders.map((order) => {
                        const stepIdx = ORDER_STEPS.indexOf(order.status);
                        const isCancelled = order.status === "CANCELLED";

                        return (
                          <div
                            key={order.id}
                            className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 shadow-sm"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E2DA] pb-4">
                              <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C67D53]">
                                  {order.orderNumber}
                                </p>
                                <p className="mt-0.5 text-xs text-[#78716C]">
                                  {new Date(order.createdAt).toLocaleDateString(
                                    locale === "es" ? "es-MX" : "en-US",
                                    {
                                      year: "numeric",
                                      month: "long",
                                      day: "numeric",
                                    }
                                  )}
                                </p>
                              </div>

                              <div className="flex items-center gap-3">
                                <Badge
                                  variant={
                                    isCancelled
                                      ? "danger"
                                      : order.status === "DELIVERED"
                                        ? "success"
                                        : "terracotta"
                                  }
                                >
                                  {t.orderStatus[order.status]}
                                </Badge>
                                <span className="text-base font-semibold text-[#1C1917]">
                                  {formatPrice(order.total, locale)}
                                </span>
                              </div>
                            </div>

                            {/* Visual Progress Bar */}
                            {!isCancelled && (
                              <div className="my-6">
                                <div className="grid grid-cols-4 gap-2">
                                  {ORDER_STEPS.map((step, idx) => {
                                    const completed = stepIdx >= idx;
                                    return (
                                      <div
                                        key={step}
                                        className="flex flex-col gap-2"
                                      >
                                        <div
                                          className={cn(
                                            "h-1.5 w-full rounded-full transition-colors",
                                            completed
                                              ? "bg-[#C67D53]"
                                              : "bg-[#E7E2DA]"
                                          )}
                                        />
                                        <span
                                          className={cn(
                                            "text-[10px] sm:text-xs font-medium",
                                            completed
                                              ? "text-[#1C1917]"
                                              : "text-[#78716C]"
                                          )}
                                        >
                                          {t.orderStatus[step]}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            {/* Items */}
                            <div className="space-y-3 pt-2">
                              {order.items.map((item) => (
                                <div
                                  key={`${item.productId}-${item.variantId}`}
                                  className="flex items-center gap-3.5"
                                >
                                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#E7E2DA]">
                                    <Image
                                      src={item.image}
                                      alt={localize(item.productName)}
                                      fill
                                      sizes="56px"
                                      className="object-cover"
                                    />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-[#1C1917]">
                                      {localize(item.productName)}
                                    </p>
                                    <p className="text-xs text-[#78716C]">
                                      {localize(item.variantName)} ×{" "}
                                      {item.quantity}
                                    </p>
                                  </div>
                                  <span className="text-sm font-medium text-[#1C1917]">
                                    {formatPrice(
                                      item.price * item.quantity,
                                      locale
                                    )}
                                  </span>
                                </div>
                              ))}
                            </div>

                            <div className="mt-5 flex justify-end border-t border-[#E7E2DA]/70 pt-4">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleReorder(order.id)}
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                {t.account.reorder}
                              </Button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {/* === PROFILE TAB === */}
                {activeTab === "profile" && (
                  <form
                    onSubmit={handleSaveProfile}
                    className="max-w-xl rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 space-y-5"
                  >
                    <Input
                      label={t.auth.fullName}
                      value={fullName || currentUser.fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                    <Input
                      label={locale === "es" ? "Teléfono" : "Phone"}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+52 55 ..."
                    />
                    <Input
                      label={
                        locale === "es"
                          ? "Nueva contraseña (opcional)"
                          : "New password (optional)"
                      }
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                    <div className="flex items-center gap-3 pt-2">
                      <Button type="submit" variant="primary" size="md">
                        {t.account.saveChanges}
                      </Button>
                      {profileSaved && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                          <Check className="h-4 w-4" />
                          {locale === "es" ? "Guardado" : "Saved"}
                        </span>
                      )}
                    </div>
                  </form>
                )}

                {/* === ADDRESSES TAB === */}
                {activeTab === "addresses" && (
                  <div className="space-y-6">
                    <div className="flex justify-end">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setShowAddrForm((v) => !v)}
                      >
                        <Plus className="h-4 w-4" />
                        {t.account.addAddress}
                      </Button>
                    </div>

                    {showAddrForm && (
                      <form
                        onSubmit={handleAddAddress}
                        className="rounded-3xl border border-[#E7E2DA] bg-white p-6 grid grid-cols-1 gap-4 sm:grid-cols-2"
                      >
                        <Input
                          label={locale === "es" ? "Etiqueta (ej. Casa, Oficina)" : "Label (e.g. Home, Office)"}
                          value={addrLabel}
                          onChange={(e) => setAddrLabel(e.target.value)}
                          required
                        />
                        <Input
                          label={locale === "es" ? "Teléfono" : "Phone"}
                          value={addrPhone}
                          onChange={(e) => setAddrPhone(e.target.value)}
                          required
                        />
                        <div className="sm:col-span-2">
                          <Input
                            label={locale === "es" ? "Calle y número" : "Street Address"}
                            value={addrStreet}
                            onChange={(e) => setAddrStreet(e.target.value)}
                            required
                          />
                        </div>
                        <Input
                          label={locale === "es" ? "Ciudad" : "City"}
                          value={addrCity}
                          onChange={(e) => setAddrCity(e.target.value)}
                          required
                        />
                        <Input
                          label={locale === "es" ? "Estado" : "State"}
                          value={addrState}
                          onChange={(e) => setAddrState(e.target.value)}
                          required
                        />
                        <Input
                          label={t.store.postalCode}
                          value={addrPostal}
                          onChange={(e) => setAddrPostal(e.target.value)}
                          required
                        />
                        <Input
                          label={locale === "es" ? "País" : "Country"}
                          value={addrCountry}
                          onChange={(e) => setAddrCountry(e.target.value)}
                          required
                        />
                        <div className="sm:col-span-2 flex gap-3">
                          <Button type="submit" variant="terracotta" size="md">
                            {t.admin.save}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="md"
                            onClick={() => setShowAddrForm(false)}
                          >
                            {t.admin.cancel}
                          </Button>
                        </div>
                      </form>
                    )}

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      {currentUser.addresses.map((addr) => (
                        <div
                          key={addr.id}
                          className="flex flex-col justify-between rounded-3xl border border-[#E7E2DA] bg-white p-6"
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="font-serif text-lg font-medium text-[#1C1917]">
                                {addr.label}
                              </span>
                              {addr.isDefault && (
                                <Badge variant="terracotta">
                                  {t.account.defaultAddress}
                                </Badge>
                              )}
                            </div>
                            <p className="mt-2 text-sm text-[#78716C]">
                              {addr.street}
                            </p>
                            <p className="text-sm text-[#78716C]">
                              {addr.city}, {addr.state} {addr.postalCode}
                            </p>
                            <p className="text-xs text-[#78716C] mt-1">
                              {addr.country} · {addr.phone}
                            </p>
                          </div>

                          <div className="mt-5 flex items-center justify-between border-t border-[#E7E2DA]/70 pt-4">
                            {!addr.isDefault ? (
                              <button
                                type="button"
                                onClick={() => setDefaultAddress(addr.id)}
                                className="text-xs font-semibold text-[#C67D53] hover:underline cursor-pointer"
                              >
                                {t.account.setDefault}
                              </button>
                            ) : (
                              <span />
                            )}
                            <button
                              type="button"
                              onClick={() => deleteAddress(addr.id)}
                              className="text-[#78716C] hover:text-rose-600 cursor-pointer"
                              aria-label={t.admin.delete}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* === WISHLIST TAB === */}
                {activeTab === "wishlist" && (
                  <div>
                    {wishlistProducts.length === 0 ? (
                      <div className="rounded-3xl border border-[#E7E2DA] bg-white p-12 text-center">
                        <Heart className="mx-auto h-8 w-8 text-[#C67D53]" />
                        <p className="mt-3 font-serif text-xl text-[#1C1917]">
                          {locale === "es"
                            ? "Tu lista de deseos está vacía."
                            : "Your wishlist is empty."}
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {wishlistProducts.map((product) => (
                          <div
                            key={product.id}
                            className="flex flex-col rounded-3xl border border-[#E7E2DA] bg-white p-3.5"
                          >
                            <Link
                              href={`/product/${product.slug}`}
                              className="relative aspect-[4/4.5] w-full overflow-hidden rounded-2xl bg-[#E7E2DA]"
                            >
                              <Image
                                src={product.images[0]}
                                alt={localize(product.name)}
                                fill
                                sizes="(max-width: 640px) 100vw, 25vw"
                                className="object-cover"
                              />
                            </Link>
                            <div className="mt-3 flex-1">
                              <p className="font-serif text-base font-medium text-[#1C1917] line-clamp-1">
                                {localize(product.name)}
                              </p>
                              <p className="mt-0.5 text-sm font-semibold text-[#C67D53]">
                                {formatPrice(product.price, locale)}
                              </p>
                            </div>
                            <div className="mt-4 flex gap-2">
                              <Button
                                variant="primary"
                                size="sm"
                                className="flex-1"
                                onClick={() => {
                                  const firstVar = product.variants[0]?.id ?? "";
                                  addItem(product.id, firstVar, 1);
                                  openCart();
                                }}
                              >
                                <ShoppingBag className="h-3.5 w-3.5" />
                                {t.account.moveToCart}
                              </Button>
                              <button
                                type="button"
                                onClick={() => toggleWishlist(product.id)}
                                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E7E2DA] text-[#78716C] hover:text-rose-600 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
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
