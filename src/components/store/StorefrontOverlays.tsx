"use client";

import React from "react";
import { CartDrawer } from "@/components/store/CartDrawer";
import { AuthModal } from "@/components/store/AuthModal";
import { QuickViewModal } from "@/components/store/QuickViewModal";
import { CompareModal } from "@/components/store/CompareModal";
import { ToastProvider } from "@/components/ui/Toast";

export function StorefrontOverlays() {
  return (
    <>
      <CartDrawer />
      <AuthModal />
      <QuickViewModal />
      <CompareModal />
      <ToastProvider />
    </>
  );
}
