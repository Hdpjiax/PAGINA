"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Mail, Lock, User as UserIcon, ShieldCheck } from "lucide-react";
import { z } from "zod";
import { useTranslation } from "@/i18n/useTranslation";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const signUpSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

export function AuthModal() {
  const { locale, t } = useTranslation();
  const isAuthOpen = useUIStore((s) => s.isAuthOpen);
  const closeAuth = useUIStore((s) => s.closeAuth);
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (mode === "signin") {
      const parsed = signInSchema.safeParse({ email, password });
      if (!parsed.success) {
        setErrorMsg(
          locale === "es"
            ? "Ingresa un correo válido y contraseña (mín. 6 caracteres)."
            : "Enter a valid email and password (min. 6 characters)."
        );
        return;
      }
      const res = login(email, password);
      if (!res.ok) {
        setErrorMsg(
          res.error === "blocked"
            ? t.auth.accountBlocked
            : t.auth.invalidCredentials
        );
        return;
      }
      closeAuth();
    } else {
      const parsed = signUpSchema.safeParse({ fullName, email, password });
      if (!parsed.success) {
        setErrorMsg(
          locale === "es"
            ? "Completa tu nombre, un correo válido y contraseña (mín. 6 caracteres)."
            : "Complete your name, valid email, and password (min. 6 characters)."
        );
        return;
      }
      const res = register(email, password, fullName);
      if (!res.ok) {
        setErrorMsg(t.auth.emailExists);
        return;
      }
      closeAuth();
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setMode("signin");
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMsg(null);
  };

  return (
    <AnimatePresence>
      {isAuthOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAuth}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl border border-[#E7E2DA] bg-[#FAF8F5] p-6 sm:p-8 shadow-2xl"
          >
            <button
              type="button"
              onClick={closeAuth}
              aria-label={t.nav.close}
              className="absolute top-4 right-4 rounded-full p-2 text-[#78716C] hover:bg-[#E7E2DA]/70 hover:text-[#1C1917] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C67D53]">
                {t.brand.name}
              </p>
              <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-medium text-[#1C1917]">
                {mode === "signin" ? t.auth.signInTitle : t.auth.signUpTitle}
              </h2>
              <p className="mt-1 text-xs text-[#78716C]">
                {mode === "signin"
                  ? t.auth.signInSubtitle
                  : t.auth.signUpSubtitle}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <Input
                  label={t.auth.fullName}
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Sofía Mendoza"
                  leftIcon={<UserIcon className="h-4 w-4" />}
                />
              )}

              <Input
                label={t.auth.email}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                leftIcon={<Mail className="h-4 w-4" />}
              />

              <Input
                label={t.auth.password}
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                leftIcon={<Lock className="h-4 w-4" />}
              />

              {errorMsg && (
                <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 border border-rose-200">
                  {errorMsg}
                </p>
              )}

              <Button type="submit" variant="primary" size="lg" className="w-full">
                {mode === "signin" ? t.auth.signInBtn : t.auth.signUpBtn}
              </Button>
            </form>

            {/* Quick Demo Credentials for Instant Testing */}
            <div className="mt-5 rounded-2xl border border-[#E7E2DA] bg-[#F3EFE9]/80 p-3.5">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#C67D53]" />
                {locale === "es" ? "Acceso rápido de prueba" : "Quick demo access"}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo("admin@atelierhome.com", "Admin1234!")}
                  className="rounded-full border border-[#E7E2DA] bg-white px-3 py-1 text-[11px] font-medium text-[#1C1917] hover:border-[#C67D53] cursor-pointer"
                >
                  Admin Studio
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo("cliente@atelierhome.com", "Cliente1234!")}
                  className="rounded-full border border-[#E7E2DA] bg-white px-3 py-1 text-[11px] font-medium text-[#1C1917] hover:border-[#C67D53] cursor-pointer"
                >
                  {locale === "es" ? "Cliente Demo" : "Demo Customer"}
                </button>
              </div>
            </div>

            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "signin" ? "signup" : "signin");
                  setErrorMsg(null);
                }}
                className="text-xs font-medium text-[#78716C] hover:text-[#C67D53] transition-colors cursor-pointer"
              >
                {mode === "signin"
                  ? t.auth.switchToSignUp
                  : t.auth.switchToSignIn}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
