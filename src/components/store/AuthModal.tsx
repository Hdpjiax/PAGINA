"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Mail,
  Lock,
  User as UserIcon,
  Phone,
  ShieldCheck,
  Eye,
  EyeOff,
  Sparkles,
} from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { useTranslation } from "@/i18n/useTranslation";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { PHONE_COUNTRIES } from "@/data/geoData";
import { cn } from "@/lib/utils";

const signInSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6),
});

const signUpSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3)
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/),
  email: z.string().trim().email(),
  phone: z
    .string()
    .trim()
    .refine((val) => {
      const digits = val.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 15;
    }),
  password: z
    .string()
    .min(8)
    .regex(/[A-Z]/)
    .regex(/[a-z]/)
    .regex(/[0-9]/),
});

export function AuthModal() {
  const { locale, t } = useTranslation();
  const isAuthOpen = useUIStore((s) => s.isAuthOpen);
  const closeAuth = useUIStore((s) => s.closeAuth);
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [phoneCode, setPhoneCode] = useState("+52");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  const passwordStrength = useMemo(() => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    return score;
  }, [password]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setGeneralError(null);

    if (mode === "signin") {
      const parsed = signInSchema.safeParse({ email, password });
      if (!parsed.success) {
        const errs: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0]);
          if (key === "email") {
            errs.email =
              locale === "es"
                ? "Correo electrónico inválido."
                : "Invalid email address.";
          }
          if (key === "password") {
            errs.password =
              locale === "es"
                ? "Mínimo 6 caracteres."
                : "Minimum 6 characters.";
          }
        }
        setFieldErrors(errs);
        return;
      }

      const res = login(email, password);
      if (!res.ok) {
        setGeneralError(
          res.error === "blocked"
            ? t.auth.accountBlocked
            : t.auth.invalidCredentials
        );
        return;
      }
      toast.success(
        locale === "es"
          ? "¡Bienvenido de vuelta a Atelier Home!"
          : "Welcome back to Atelier Home!"
      );
      closeAuth();
    } else {
      const parsed = signUpSchema.safeParse({
        fullName,
        email,
        phone,
        password,
      });

      if (!parsed.success) {
        const errs: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0]);
          if (key === "fullName") {
            errs.fullName =
              locale === "es"
                ? "Ingresa tu nombre completo (solo letras, mín. 3 caracteres)."
                : "Enter your full name (letters only, min. 3 chars).";
          } else if (key === "email") {
            errs.email =
              locale === "es"
                ? "Ingresa un correo electrónico válido."
                : "Enter a valid email address.";
          } else if (key === "phone") {
            errs.phone =
              locale === "es"
                ? "Ingresa un teléfono válido (10 a 15 dígitos)."
                : "Enter a valid phone number (10–15 digits).";
          } else if (key === "password") {
            errs.password =
              locale === "es"
                ? "Mín. 8 caracteres, 1 mayúscula, 1 minúscula y 1 número."
                : "Min. 8 chars, 1 uppercase, 1 lowercase, and 1 number.";
          }
        }
        setFieldErrors(errs);
        return;
      }

      const res = register(email, password, fullName, `${phoneCode} ${phone}`);
      if (!res.ok) {
        setGeneralError(t.auth.emailExists);
        return;
      }
      toast.success(
        locale === "es"
          ? "Cuenta creada con acceso inmediato."
          : "Account created with instant access."
      );
      closeAuth();
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setMode("signin");
    setEmail(demoEmail);
    setPassword(demoPass);
    setFieldErrors({});
    setGeneralError(null);
  };

  return (
    <AnimatePresence>
      {isAuthOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAuth}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/65 p-3 sm:p-6 backdrop-blur-md"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[92vh] w-full max-w-3xl grid-cols-1 overflow-y-auto rounded-3xl border border-[#E7E2DA] bg-[#FAF8F5] shadow-2xl md:grid-cols-12 md:overflow-hidden"
          >
            <button
              type="button"
              onClick={closeAuth}
              aria-label={t.nav.close}
              className="absolute top-4 right-4 z-20 rounded-full bg-[#FAF8F5]/90 p-2 text-[#78716C] hover:bg-[#E7E2DA] hover:text-[#1C1917] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left Editorial Visual Column */}
            <div className="relative hidden md:flex md:col-span-5 flex-col justify-between bg-[#1C1917] p-8 text-[#FAF8F5] overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85"
                alt="Atelier Home Sanctuary"
                fill
                sizes="340px"
                className="object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917] via-[#1C1917]/40 to-[#1C1917]/50" />

              <div className="relative z-10">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] backdrop-blur-md">
                  <Sparkles className="h-3 w-3 text-[#C67D53]" />
                  {t.brand.name}
                </span>
              </div>

              <div className="relative z-10 space-y-3">
                <p className="font-serif text-2xl leading-snug font-medium">
                  {locale === "es"
                    ? "Tu santuario editorial, a un clic de distancia."
                    : "Your editorial sanctuary, one click away."}
                </p>
                <p className="text-xs leading-relaxed text-[#E7E2DA]/80">
                  {locale === "es"
                    ? "Acceso inmediato sin verificación por correo. Guarda favoritos, rastrea tus pedidos White-Glove y administra tus direcciones."
                    : "Instant access with zero email verification. Save favorites, track White-Glove deliveries, and manage addresses."}
                </p>
              </div>
            </div>

            {/* Right Interactive Form Column */}
            <div className="p-6 sm:p-8 md:col-span-7 md:overflow-y-auto">
              {/* Animated Mode Pill Switcher */}
              <div className="mb-6 inline-flex rounded-full border border-[#E7E2DA] bg-[#F3EFE9] p-1">
                {(["signin", "signup"] as const).map((m) => {
                  const active = mode === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setMode(m);
                        setFieldErrors({});
                        setGeneralError(null);
                      }}
                      className={cn(
                        "relative z-10 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer",
                        active ? "text-[#FAF8F5]" : "text-[#78716C]"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="auth-mode-pill"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 32,
                          }}
                          className="absolute inset-0 -z-10 rounded-full bg-[#1C1917]"
                        />
                      )}
                      {m === "signin" ? t.auth.signInBtn : t.auth.signUpBtn}
                    </button>
                  );
                })}
              </div>

              <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
                {mode === "signin" ? t.auth.signInTitle : t.auth.signUpTitle}
              </h2>
              <p className="mt-1 text-xs text-[#78716C]">
                {mode === "signin"
                  ? t.auth.signInSubtitle
                  : t.auth.signUpSubtitle}
              </p>

              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5" noValidate>
                {mode === "signup" && (
                  <>
                    <Input
                      label={t.auth.fullName}
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      error={fieldErrors.fullName}
                      placeholder="Sofía Mendoza"
                      leftIcon={<UserIcon className="h-4 w-4" />}
                    />
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                        {locale === "es" ? "Teléfono" : "Phone Number"}
                      </label>
                      <div className="flex gap-2">
                        <Select
                          value={phoneCode}
                          onChange={setPhoneCode}
                          searchable={false}
                          className="w-36 shrink-0"
                          triggerClassName="px-2.5 text-xs font-semibold"
                          options={PHONE_COUNTRIES.map((pc) => ({
                            value: pc.code,
                            label: pc.label,
                          }))}
                        />
                        <Input
                          type="tel"
                          value={phone}
                          onChange={(e) =>
                            setPhone(e.target.value.replace(/[^\d\s-]/g, ""))
                          }
                          placeholder="55 1234 5678"
                          leftIcon={<Phone className="h-4 w-4" />}
                        />
                      </div>
                      {fieldErrors.phone && (
                        <p className="text-xs text-rose-600">
                          {fieldErrors.phone}
                        </p>
                      )}
                    </div>
                  </>
                )}

                <Input
                  label={t.auth.email}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={fieldErrors.email}
                  placeholder="correo@ejemplo.com"
                  leftIcon={<Mail className="h-4 w-4" />}
                />

                <div className="relative">
                  <Input
                    label={t.auth.password}
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={fieldErrors.password}
                    placeholder="••••••••"
                    leftIcon={<Lock className="h-4 w-4" />}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 top-8.5 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {/* Live Password Strength Meter on Sign Up */}
                {mode === "signup" && password.length > 0 && (
                  <div className="space-y-1">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((lvl) => (
                        <div
                          key={lvl}
                          className={cn(
                            "h-1 rounded-full transition-colors",
                            passwordStrength >= lvl
                              ? passwordStrength <= 2
                                ? "bg-amber-500"
                                : "bg-emerald-600"
                              : "bg-[#E7E2DA]"
                          )}
                        />
                      ))}
                    </div>
                    <p className="text-[10px] text-[#78716C]">
                      {locale === "es"
                        ? "Requiere 8+ caracteres, mayúscula, minúscula y número."
                        : "Requires 8+ chars, uppercase, lowercase, and number."}
                    </p>
                  </div>
                )}

                {generalError && (
                  <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                    {generalError}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="terracotta"
                  size="lg"
                  className="w-full mt-2"
                >
                  {mode === "signin" ? t.auth.signInBtn : t.auth.signUpBtn}
                </Button>
              </form>

              {/* Quick Demo Credentials */}
              <div className="mt-5 rounded-2xl border border-[#E7E2DA] bg-[#F3EFE9]/80 p-3.5">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C67D53]" />
                  {locale === "es"
                    ? "Acceso rápido de prueba"
                    : "Quick demo access"}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      fillDemo("admin@atelierhome.com", "Admin1234!")
                    }
                    className="rounded-full border border-[#E7E2DA] bg-white px-3 py-1 text-[11px] font-medium text-[#1C1917] hover:border-[#C67D53] cursor-pointer"
                  >
                    Admin Studio
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      fillDemo("cliente@atelierhome.com", "Cliente1234!")
                    }
                    className="rounded-full border border-[#E7E2DA] bg-white px-3 py-1 text-[11px] font-medium text-[#1C1917] hover:border-[#C67D53] cursor-pointer"
                  >
                    {locale === "es" ? "Cliente Demo" : "Demo Customer"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
