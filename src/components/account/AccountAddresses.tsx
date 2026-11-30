"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/i18n/useTranslation";
import { useAuthStore, type StoredAccount } from "@/store/useAuthStore";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";

interface AccountAddressesProps {
  user: StoredAccount;
}

export function AccountAddresses({ user }: AccountAddressesProps) {
  const { locale, t } = useTranslation();
  const addAddress = useAuthStore((s) => s.addAddress);
  const deleteAddress = useAuthStore((s) => s.deleteAddress);
  const setDefaultAddress = useAuthStore((s) => s.setDefaultAddress);

  const [showForm, setShowForm] = useState(false);
  const [label, setLabel] = useState("Casa");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("México");
  const [phone, setPhone] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!street.trim()) return;
    addAddress({
      label: label.trim() || "Casa",
      recipientName: user.fullName,
      street: street.trim(),
      city: city.trim(),
      state: stateName.trim(),
      postalCode: postalCode.trim(),
      country: country.trim(),
      phone: phone.trim() || user.phone || "",
      isDefault: user.addresses.length === 0,
    });
    toast.success(
      locale === "es" ? "Dirección agregada" : "Address added"
    );
    setShowForm(false);
    setStreet("");
    setCity("");
    setStateName("");
    setPostalCode("");
    setPhone("");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button
          variant="primary"
          size="sm"
          onClick={() => setShowForm((v) => !v)}
        >
          <Plus className="h-4 w-4" />
          {t.account.addAddress}
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="rounded-3xl border border-[#E7E2DA] bg-white p-6 grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <Input
            label={locale === "es" ? "Etiqueta (Casa, Oficina)" : "Label (Home, Office)"}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            required
          />
          <Input
            label={locale === "es" ? "Teléfono" : "Phone"}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          <div className="sm:col-span-2">
            <Input
              label={locale === "es" ? "Calle y número" : "Street Address"}
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              required
            />
          </div>
          <Input
            label={locale === "es" ? "Ciudad" : "City"}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            required
          />
          <Input
            label={locale === "es" ? "Estado" : "State"}
            value={stateName}
            onChange={(e) => setStateName(e.target.value)}
            required
          />
          <Input
            label={t.store.postalCode}
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
            required
          />
          <Input
            label={locale === "es" ? "País" : "Country"}
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            required
          />
          <div className="sm:col-span-2 flex gap-3">
            <Button type="submit" variant="terracotta" size="md">
              {t.admin.save}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={() => setShowForm(false)}
            >
              {t.admin.cancel}
            </Button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {user.addresses.map((addr) => (
          <div
            key={addr.id}
            className="flex flex-col justify-between rounded-3xl border border-[#E7E2DA] bg-white p-6 shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-serif text-lg font-medium text-[#1C1917]">
                  {addr.label}
                </span>
                {addr.isDefault && (
                  <Badge variant="terracotta">{t.account.defaultAddress}</Badge>
                )}
              </div>
              <p className="mt-2 text-sm text-[#78716C]">{addr.street}</p>
              <p className="text-sm text-[#78716C]">
                {addr.city}, {addr.state} {addr.postalCode}
              </p>
              <p className="text-xs text-[#78716C] mt-1">
                {addr.country} · {addr.phone}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#E7E2DA]/70 pt-4">
              {!addr.isDefault ? (
                <button
                  type="button"
                  onClick={() => {
                    setDefaultAddress(addr.id);
                    toast.success(
                      locale === "es"
                        ? "Dirección predeterminada actualizada"
                        : "Default address updated"
                    );
                  }}
                  className="text-xs font-semibold text-[#C67D53] hover:underline cursor-pointer"
                >
                  {t.account.setDefault}
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => deleteAddress(addr.id)}
                className="text-[#78716C] hover:text-rose-600 cursor-pointer"
                aria-label={t.admin.delete}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
