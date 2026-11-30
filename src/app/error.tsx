"use client";

import React from "react";
import Link from "next/link";
import { RotateCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useTranslation } from "@/i18n/useTranslation";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAF8F5] px-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C67D53]">
        {t.brand.name}
      </p>
      <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-medium text-[#1C1917]">
        {t.pages.error.title}
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#78716C]">
        {t.pages.error.subtitle}
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button variant="terracotta" size="md" onClick={reset}>
          <RotateCcw className="h-4 w-4" />
          {t.pages.error.retry}
        </Button>
        <Link href="/">
          <Button variant="outline" size="md">
            <Home className="h-4 w-4" />
            {t.pages.error.goHome}
          </Button>
        </Link>
      </div>
    </div>
  );
}
