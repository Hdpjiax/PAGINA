"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  ShoppingBag,
  User,
  Heart,
  Menu,
  X,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { cn, formatPrice } from "@/lib/utils";
import { useCatalogStore } from "@/store/useCatalogStore";
import { BrandLogo } from "@/components/ui/BrandLogo";

interface NavbarProps {
  overHero?: boolean;
}

export function Navbar({ overHero = true }: NavbarProps) {
  const { locale, setLocale, t, localize } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const items = useCartStore((s) => s.items);
  const {
    isSearchOpen,
    openSearch,
    closeSearch,
    openCart,
    openAuth,
    activeCategory,
    setActiveCategory,
  } = useUIStore();
  const categories = useCatalogStore((s) => s.categories);
  const accounts = useAuthStore((s) => s.accounts);
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const wishlistIds = useWishlistStore((s) => s.productIds);

  const currentUser = accounts.find((a) => a.id === currentUserId) ?? null;

  const visibleCategories = useMemo(
    () =>
      [...categories]
        .filter((c) => c.visible)
        .sort((a, b) => a.order - b.order),
    [categories]
  );

  const handleNavCategoryClick = (slug: typeof activeCategory) => {
    setActiveCategory(slug);
    if (pathname !== "/") {
      router.push("/#collections");
    } else {
      document.getElementById("collections")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isSearchOpen) {
        closeSearch();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSearchOpen, closeSearch, openSearch]);

  const cartCount = mounted
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const isTransparent = overHero && !scrolled && !isSearchOpen;

  const products = useCatalogStore((s) => s.products);

  const searchResults = useMemo(() => {
    const activeProducts = products.filter((p) => p.active);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeProducts.slice(0, 4);
    return activeProducts
      .filter(
        (item) =>
          item.name.es.toLowerCase().includes(q) ||
          item.name.en.toLowerCase().includes(q) ||
          item.materials.es.toLowerCase().includes(q) ||
          item.materials.en.toLowerCase().includes(q) ||
          t.categories[item.category].toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [searchQuery, products, t]);

  const navLinks = [
    { href: "/#collections", label: t.nav.collections },
    { href: "/lookbook", label: "Lookbook" },
    { href: "/reviews", label: locale === "es" ? "Reseñas" : "Reviews" },
    { href: "/#shop-the-room", label: t.nav.shopTheRoom },
    ...(mounted && currentUser?.role === "ADMIN"
      ? [{ href: "/admin", label: t.nav.admin }]
      : []),
  ];

  return (
    <>
      <header
        className={cn(
          "fixed left-0 right-0 z-40 transition-all duration-300",
          isTransparent
            ? "top-9 bg-gradient-to-b from-[#1C1917]/55 to-transparent text-[#FAF8F5]"
            : "top-0 bg-[#FAF8F5]/88 backdrop-blur-md border-b border-[#E7E2DA] text-[#1C1917] shadow-[0_4px_24px_-12px_rgba(28,25,23,0.12)]"
        )}
      >
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Mobile Menu + Brand */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.nav.menu}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-current/10 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link href="/" aria-label={t.brand.name}>
              <BrandLogo tone={isTransparent ? "light" : "dark"} />
            </Link>
          </div>

          {/* Center: Editorial Links */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="relative text-xs font-medium uppercase tracking-[0.16em] opacity-85 hover:opacity-100 transition-opacity py-1 group"
              >
                {link.label}
                <span className="absolute bottom-0 left-0 h-[1.5px] w-0 bg-[#C67D53] transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </nav>

          {/* Right: Search, Language Toggle, Account, Wishlist, Cart */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Predictive Search Trigger */}
            <button
              type="button"
              onClick={openSearch}
              aria-label={t.nav.searchPlaceholder}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs transition-colors cursor-pointer",
                isTransparent
                  ? "hover:bg-white/15"
                  : "hover:bg-[#E7E2DA]/70"
              )}
            >
              <Search className="h-4 w-4" />
              <span className="hidden xl:inline text-[11px] uppercase tracking-[0.14em] opacity-75">
                ⌘K
              </span>
            </button>

            {/* Animated ES / EN Language Switcher */}
            <div
              className={cn(
                "relative flex items-center rounded-full p-0.5 border text-[11px] font-semibold tracking-wider",
                isTransparent
                  ? "border-white/30 bg-white/10"
                  : "border-[#E7E2DA] bg-[#F3EFE9]"
              )}
              role="group"
              aria-label="Language selector"
            >
              {(["es", "en"] as const).map((lang) => {
                const active = locale === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLocale(lang)}
                    className={cn(
                      "relative z-10 px-2.5 py-1 uppercase transition-colors cursor-pointer rounded-full",
                      active
                        ? "text-[#FAF8F5]"
                        : isTransparent
                          ? "text-white/80 hover:text-white"
                          : "text-[#78716C] hover:text-[#1C1917]"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="navbar-lang-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 -z-10 rounded-full bg-[#C67D53]"
                      />
                    )}
                    {lang}
                  </button>
                );
              })}
            </div>

            {/* Account */}
            {mounted && currentUser ? (
              <Link
                href="/account"
                aria-label={t.nav.account}
                title={currentUser.fullName}
                className={cn(
                  "hidden sm:inline-flex relative h-9 w-9 items-center justify-center rounded-full transition-colors",
                  isTransparent ? "hover:bg-white/15" : "hover:bg-[#E7E2DA]/70"
                )}
              >
                <User className="h-4 w-4" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#C67D53]" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={openAuth}
                aria-label={t.nav.account}
                className={cn(
                  "hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer",
                  isTransparent ? "hover:bg-white/15" : "hover:bg-[#E7E2DA]/70"
                )}
              >
                <User className="h-4 w-4" />
              </button>
            )}

            {/* Wishlist */}
            <Link
              href="/account?tab=wishlist"
              aria-label={t.nav.wishlist}
              className={cn(
                "hidden sm:inline-flex relative h-9 w-9 items-center justify-center rounded-full transition-colors",
                isTransparent ? "hover:bg-white/15" : "hover:bg-[#E7E2DA]/70"
              )}
            >
              <Heart className="h-4 w-4" />
              {mounted && wishlistIds.length > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#C67D53]" />
              )}
            </Link>

            {/* Cart Button with Animated Counter */}
            <button
              type="button"
              onClick={openCart}
              aria-label={t.nav.cart}
              className={cn(
                "relative inline-flex h-9 items-center gap-1.5 rounded-full px-3 transition-colors cursor-pointer",
                isTransparent
                  ? "bg-white/15 hover:bg-white/25"
                  : "bg-[#1C1917] text-[#FAF8F5] hover:bg-[#2F2A27]"
              )}
            >
              <ShoppingBag className="h-4 w-4" />
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 25 }}
                  className="text-xs font-semibold tabular-nums"
                >
                  {cartCount}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Immersive Category Tabs Strip in Navbar (scrollable on mobile, centered on desktop) */}
        <div
          className={cn(
            "border-t transition-colors duration-300 overflow-x-auto scrollbar-none",
            isTransparent
              ? "border-white/15 bg-[#1C1917]/25 backdrop-blur-sm"
              : "border-[#E7E2DA]/80 bg-[#FAF8F5]/90"
          )}
        >
          <div className="mx-auto flex min-w-max max-w-7xl items-center justify-start lg:justify-center gap-1.5 px-4 sm:px-6 py-1.5 sm:py-2">
            {visibleCategories.map((cat) => {
              const isActive = activeCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleNavCategoryClick(cat.slug)}
                  className={cn(
                    "relative z-10 rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap",
                    isActive
                      ? isTransparent
                        ? "text-[#1C1917]"
                        : "text-[#FAF8F5]"
                      : isTransparent
                        ? "text-white/80 hover:text-white"
                        : "text-[#78716C] hover:text-[#1C1917]"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="navbar-cat-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className={cn(
                        "absolute inset-0 -z-10 rounded-full",
                        isTransparent ? "bg-[#FAF8F5]" : "bg-[#1C1917]"
                      )}
                    />
                  )}
                  {localize(cat.name)}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Predictive Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
            onClick={closeSearch}
          >
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-5 shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-[#E7E2DA] pb-3.5">
                <Search className="h-5 w-5 text-[#C67D53]" />
                <input
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.nav.searchPlaceholder}
                  className="w-full bg-transparent text-base text-[#1C1917] placeholder:text-[#78716C] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label={t.nav.close}
                  className="rounded-full p-1.5 text-[#78716C] hover:bg-[#E7E2DA]/60 hover:text-[#1C1917] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4">
                <p className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                  <Sparkles className="h-3.5 w-3.5 text-[#C67D53]" />
                  {t.nav.searchPopular}
                </p>

                {searchResults.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#78716C]">
                    {t.nav.searchNoResults}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {searchResults.map((item) => (
                      <Link
                        key={item.id}
                        href={`/product/${item.slug}`}
                        onClick={closeSearch}
                        className="group flex items-center gap-3 rounded-xl border border-transparent p-2 transition-colors hover:border-[#E7E2DA] hover:bg-white"
                      >
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#E7E2DA]">
                          <Image
                            src={item.images[0]}
                            alt={localize(item.name)}
                            fill
                            unoptimized={item.images[0]?.startsWith("data:")}
                            sizes="56px"
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-[#1C1917]">
                            {localize(item.name)}
                          </p>
                          <p className="text-xs text-[#78716C]">
                            {t.categories[item.category]} ·{" "}
                            <span className="font-semibold text-[#1C1917]">
                              {formatPrice(item.price, locale)}
                            </span>
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-[#78716C] opacity-0 transition-opacity group-hover:opacity-100" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-80 max-w-[85vw] flex-col justify-between bg-[#FAF8F5] p-6 shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#E7E2DA] pb-4">
                  <span className="font-serif text-lg font-semibold tracking-[0.14em] uppercase text-[#1C1917]">
                    {t.brand.name}
                  </span>
                  <button
                    type="button"
                    aria-label={t.nav.close}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-full p-2 text-[#1C1917] hover:bg-[#E7E2DA] cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <nav className="mt-6 flex flex-col gap-4">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="font-serif text-xl text-[#1C1917] hover:text-[#C67D53] transition-colors"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="border-t border-[#E7E2DA] pt-4 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuth();
                  }}
                  className="flex items-center gap-2.5 text-sm font-medium text-[#1C1917]"
                >
                  <User className="h-4 w-4 text-[#C67D53]" />
                  {t.nav.account}
                </button>
                <Link
                  href="/account?tab=wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 text-sm font-medium text-[#1C1917]"
                >
                  <Heart className="h-4 w-4 text-[#C67D53]" />
                  {t.nav.wishlist}
                </Link>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
