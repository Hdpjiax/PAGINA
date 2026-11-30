"use client";

import React from "react";
import { Toaster, toast } from "sonner";

export { toast };

export function ToastProvider() {
  return (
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
  );
}
