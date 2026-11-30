"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Landmark,
  Banknote,
  Lock,
  ShoppingBag,
} from "lucide-react";
import { z } from "zod";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useTranslation } from "@/i18n/useTranslation";
import { useCartStore, getCouponDiscountRate } from "@/store/useCartStore";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useOrdersStore } from "@/store/useOrdersStore";
import { cn, formatPrice } from "@/lib/utils";
import type { Order, PaymentMethod } from "@/types";

const checkoutSchema = z.object({
  recipientName: z.string().min(2),
  email: z.string().email(),
  street: z.string().min(4),
  city: z.string().min(2),
  state: z.string().min(2),
  postalCode: z.string().min(4),
  country: z.string().min(2),
  phone: z.string().min(7),
});

export default function CheckoutPage() {
  const { locale, t, localize } = useTranslation();
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const clearCart = useCartStore((s) => s.clearCart);
  const products = useCatalogStore((s) => s.products);
  const updateProduct = useCatalogStore((s) => s.updateProduct);
  const accounts = useAuthStore((s) => s.accounts);
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const createOrder = useOrdersStore((s) => s.createOrder);

  const currentUser = accounts.find((a) => a.id === currentUserId) ?? null;
  const defaultAddr =
    currentUser?.addresses.find((a) => a.isDefault) ??
    currentUser?.addresses[0];

  const [recipientName, setRecipientName] = useState(
    defaultAddr?.recipientName ?? currentUser?.fullName ?? ""
  );
  const [email, setEmail] = useState(currentUser?.email ?? "");
  const [street, setStreet] = useState(defaultAddr?.street ?? "");
  const [city, setCity] = useState(defaultAddr?.city ?? "");
  const [stateName, setStateName] = useState(defaultAddr?.state ?? "");
  const [postalCode, setPostalCode] = useState(defaultAddr?.postalCode ?? "");
  const [country, setCountry] = useState(defaultAddr?.country ?? "México");
  const [phone, setPhone] = useState(
    defaultAddr?.phone ?? currentUser?.phone ?? ""
  );

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CARD");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const resolvedItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const variant =
        product.variants.find((v) => v.id === item.variantId) ??
        product.variants[0];
      return { ...item, product, variant };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = resolvedItems.reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0
  );
  const discount = Math.round(subtotal * getCouponDiscountRate(couponCode));
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = afterDiscount === 0 || afterDiscount >= 1200 ? 0 : 85;
  const total = afterDiscount + shipping;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = checkoutSchema.safeParse({
      recipientName,
      email,
      street,
      city,
      state: stateName,
      postalCode,
      country,
      phone,
    });

    if (!parsed.success) {
      setErrorMsg(
        locale === "es"
          ? "Por favor completa todos los campos de envío correctamente."
          : "Please complete all shipping address fields accurately."
      );
      return;
    }

    const orderItems = resolvedItems.map((i) => ({
      productId: i.product.id,
      variantId: i.variant?.id ?? "",
      productName: i.product.name,
      variantName: i.variant?.name ?? { es: "Estándar", en: "Standard" },
      image: i.variant?.image || i.product.images[0],
      price: i.product.price,
      quantity: i.quantity,
    }));

    const order = createOrder({
      userId: currentUser?.id ?? "guest",
      customerName: recipientName.trim(),
      customerEmail: email.trim().toLowerCase(),
      shippingAddress: {
        label: defaultAddr?.label ?? "Envío",
        recipientName: recipientName.trim(),
        street: street.trim(),
        city: city.trim(),
        state: stateName.trim(),
        postalCode: postalCode.trim(),
        country: country.trim(),
        phone: phone.trim(),
      },
      paymentMethod,
      items: orderItems,
      subtotal,
      discount,
      shipping,
      total,
      couponCode: couponCode ?? undefined,
    });

    // Decrement stock in live catalog
    for (const item of resolvedItems) {
      if (!item.variant) continue;
      updateProduct(item.product.id, {
        variants: item.product.variants.map((v) =>
          v.id === item.variant.id
            ? { ...v, stock: Math.max(0, v.stock - item.quantity) }
            : v
        ),
      });
    }

    clearCart();
    setConfirmedOrder(order);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar overHero={false} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-28 pb-20 sm:px-6 lg:px-8">
        {confirmedOrder ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-xl rounded-3xl border border-[#E7E2DA] bg-white p-8 sm:p-12 text-center shadow-xl"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-900/10 text-emerald-700">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="mt-5 font-serif text-3xl sm:text-4xl font-medium text-[#1C1917]">
              {t.checkout.orderSuccessTitle}
            </h1>
            <p className="mt-2 text-sm text-[#78716C]">
              {t.checkout.orderSuccessSubtitle}
            </p>

            <div className="mt-6 rounded-2xl border border-[#E7E2DA] bg-[#F3EFE9] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#78716C]">
                {t.checkout.orderNumber}
              </p>
              <p className="mt-1 font-serif text-2xl font-semibold text-[#C67D53]">
                {confirmedOrder.orderNumber}
              </p>
              <p className="mt-2 text-xs text-[#78716C]">
                {t.cart.total}:{" "}
                <span className="font-semibold text-[#1C1917]">
                  {formatPrice(confirmedOrder.total, locale)}
                </span>
              </p>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
              <Link href="/account">
                <Button variant="primary" size="lg" className="w-full sm:w-auto">
                  {t.checkout.viewOrders}
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  {t.cart.exploreBtn}
                </Button>
              </Link>
            </div>
          </motion.div>
        ) : resolvedItems.length === 0 ? (
          <div className="mx-auto max-w-md py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F3EFE9] text-[#C67D53]">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h1 className="mt-4 font-serif text-2xl text-[#1C1917]">
              {t.cart.emptyTitle}
            </h1>
            <p className="mt-2 text-sm text-[#78716C]">{t.cart.emptySubtitle}</p>
            <Link href="/" className="mt-6 inline-block">
              <Button variant="primary" size="lg">
                {t.cart.exploreBtn}
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#78716C] hover:text-[#1C1917]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t.admin.backToStore}
              </Link>
              <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-medium text-[#1C1917]">
                {t.checkout.title}
              </h1>
            </div>

            <form
              onSubmit={handlePlaceOrder}
              className="grid grid-cols-1 gap-10 lg:grid-cols-12"
            >
              {/* Left: Shipping + Payment */}
              <div className="space-y-8 lg:col-span-7">
                <div className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8">
                  <h2 className="font-serif text-xl font-medium text-[#1C1917]">
                    1. {t.checkout.shippingTitle}
                  </h2>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label={t.auth.fullName}
                      required
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                    />
                    <Input
                      label={t.auth.email}
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    <div className="sm:col-span-2">
                      <Input
                        label={locale === "es" ? "Calle y número" : "Street Address"}
                        required
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                      />
                    </div>
                    <Input
                      label={locale === "es" ? "Ciudad" : "City"}
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    />
                    <Input
                      label={locale === "es" ? "Estado / Provincia" : "State"}
                      required
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                    />
                    <Input
                      label={t.store.postalCode}
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                    />
                    <Input
                      label={locale === "es" ? "Teléfono" : "Phone"}
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                    <div className="sm:col-span-2">
                      <Input
                        label={locale === "es" ? "País" : "Country"}
                        required
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8">
                  <h2 className="font-serif text-xl font-medium text-[#1C1917]">
                    2. {t.checkout.paymentTitle}
                  </h2>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {(
                      [
                        { id: "CARD", label: t.checkout.card, icon: CreditCard },
                        { id: "TRANSFER", label: t.checkout.transfer, icon: Landmark },
                        { id: "COD", label: t.checkout.cod, icon: Banknote },
                      ] as const
                    ).map((method) => {
                      const Icon = method.icon;
                      const active = paymentMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => setPaymentMethod(method.id)}
                          className={cn(
                            "flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                            active
                              ? "border-[#1C1917] bg-[#1C1917] text-[#FAF8F5]"
                              : "border-[#E7E2DA] bg-[#FAF8F5] text-[#1C1917] hover:border-[#C67D53]"
                          )}
                        >
                          <Icon
                            className={cn(
                              "h-5 w-5",
                              active ? "text-[#C67D53]" : "text-[#78716C]"
                            )}
                          />
                          <span className="text-xs font-semibold leading-snug">
                            {method.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {errorMsg && (
                    <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
                      {errorMsg}
                    </p>
                  )}
                </div>
              </div>

              {/* Right: Summary */}
              <div className="lg:col-span-5">
                <div className="sticky top-24 rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 shadow-sm">
                  <h2 className="font-serif text-xl font-medium text-[#1C1917]">
                    {t.checkout.summaryTitle}
                  </h2>

                  <div className="mt-5 space-y-4 max-h-72 overflow-y-auto pr-1">
                    {resolvedItems.map((item) => (
                      <div
                        key={`${item.productId}-${item.variantId}`}
                        className="flex items-center gap-3"
                      >
                        <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-[#E7E2DA]">
                          <Image
                            src={item.variant?.image || item.product.images[0]}
                            alt={localize(item.product.name)}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-[#1C1917]">
                            {localize(item.product.name)}
                          </p>
                          <p className="text-xs text-[#78716C]">
                            {item.variant ? localize(item.variant.name) : ""} ×{" "}
                            {item.quantity}
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-[#1C1917]">
                          {formatPrice(
                            item.product.price * item.quantity,
                            locale
                          )}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 space-y-2 border-t border-[#E7E2DA] pt-4 text-xs">
                    <div className="flex justify-between text-[#78716C]">
                      <span>{t.cart.subtotal}</span>
                      <span className="font-medium text-[#1C1917]">
                        {formatPrice(subtotal, locale)}
                      </span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-[#C67D53]">
                        <span>
                          {t.cart.discount} ({couponCode})
                        </span>
                        <span>-{formatPrice(discount, locale)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#78716C]">
                      <span>{t.cart.shipping}</span>
                      <span className="font-medium text-[#1C1917]">
                        {shipping === 0
                          ? t.cart.free
                          : formatPrice(shipping, locale)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#E7E2DA] pt-3 text-lg font-semibold text-[#1C1917]">
                      <span>{t.cart.total}</span>
                      <span>{formatPrice(total, locale)}</span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="terracotta"
                    size="lg"
                    className="mt-6 w-full"
                  >
                    <Lock className="h-4 w-4" />
                    {t.checkout.placeOrder}
                  </Button>
                </div>
              </div>
            </form>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
