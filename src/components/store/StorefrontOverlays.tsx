"use client";

import React from "react";
import { CartDrawer } from "@/components/store/CartDrawer";
import { AuthModal } from "@/components/store/AuthModal";
import { QuickViewModal } from "@/components/store/QuickViewModal";
import { ToastProvider } from "@/components/ui/Toast";

export function StorefrontOverlays() {
  return (
    <>
      <CartDrawer />
      <AuthModal />
      <QuickViewModal />
      <ToastProvider />
    </>
  );
}
