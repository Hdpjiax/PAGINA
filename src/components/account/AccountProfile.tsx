"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/i18n/useTranslation";
import { useAuthStore, type StoredAccount } from "@/store/useAuthStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface AccountProfileProps {
  user: StoredAccount;
}

export function AccountProfile({ user }: AccountProfileProps) {
  const { locale, t } = useTranslation();
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const changePassword = useAuthStore((s) => s.changePassword);

  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [newPassword, setNewPassword] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName: fullName.trim() || user.fullName,
      phone: phone.trim(),
    });
    if (newPassword.trim().length >= 6) {
      changePassword(newPassword.trim());
      setNewPassword("");
    }
    setSaved(true);
    toast.success(
      locale === "es" ? "Perfil actualizado" : "Profile updated"
    );
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <form
      onSubmit={handleSave}
      className="max-w-xl rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 space-y-5 shadow-sm"
    >
      <Input
        label={t.auth.fullName}
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
      />
      <Input
        label={locale === "es" ? "Teléfono" : "Phone"}
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="+52 55 1234 5678"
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
        {saved && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <Check className="h-4 w-4" />
            {locale === "es" ? "Guardado" : "Saved"}
          </span>
        )}
      </div>
    </form>
  );
}
