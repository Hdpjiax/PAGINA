"use client";

import React from "react";
import { Toaster } from "sonner";
import { CartDrawer } from "@/components/store/CartDrawer";
import { AuthModal } from "@/components/store/AuthModal";
import { QuickViewModal } from "@/components/store/QuickViewModal";

export function StorefrontOverlays() {
  return (
    <>
      <CartDrawer />
      <AuthModal />
      <QuickViewModal />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#1C1917",
            color: "#FAF8F5",
            border: "1px solid #C67D53",
            borderRadius: "16px",
          },
        }}
      />
    </>
  );
}
