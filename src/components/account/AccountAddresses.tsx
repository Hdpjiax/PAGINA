"use client";

import React, { useRef, useState } from "react";
import { Check, Loader2, MapPin, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/i18n/useTranslation";
import { useAuthStore, type StoredAccount } from "@/store/useAuthStore";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  GEO_DATA,
  PHONE_COUNTRIES,
  isValidPostalCode,
  lookupPostalCode,
  type SupportedCountry,
} from "@/data/geoData";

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
  const [phoneCode, setPhoneCode] = useState("+52");
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState<SupportedCountry>("MX");
  const [postalCode, setPostalCode] = useState("");
  const [stateName, setStateName] = useState(GEO_DATA.MX.states[0].name);
  const [city, setCity] = useState(GEO_DATA.MX.states[0].cities[0]);
  const [availableColonias, setAvailableColonias] = useState<string[]>([
    "Centro",
    "Zona Metropolitana",
  ]);
  const [colonia, setColonia] = useState("Centro");
  const [street, setStreet] = useState("");
  const [zipLoading, setZipLoading] = useState(false);
  const [zipHint, setZipHint] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const zipRequestId = useRef(0);

  const currentGeo = GEO_DATA[countryCode];
  const currentStateObj =
    currentGeo.states.find((s) => s.name === stateName) ?? currentGeo.states[0];

  const cityOptions = Array.from(
    new Set([...(city ? [city] : []), ...currentStateObj.cities])
  );

  const coloniaOptions =
    availableColonias.length > 0
      ? availableColonias
      : ["Centro", "Zona Metropolitana"];

  const handleCountryChange = (newCountry: SupportedCountry) => {
    setCountryCode(newCountry);
    const geo = GEO_DATA[newCountry];
    setStateName(geo.states[0].name);
    setCity(geo.states[0].cities[0]);
    setAvailableColonias(["Centro", "Zona Metropolitana"]);
    setColonia("Centro");
    setPostalCode("");
    setZipHint(null);
    setPhoneCode(newCountry === "MX" ? "+52" : "+1");
  };

  const handleStateChange = (newState: string) => {
    setStateName(newState);
    const st = currentGeo.states.find((s) => s.name === newState);
    if (st && st.cities.length > 0) {
      setCity(st.cities[0]);
    }
  };

  const handlePostalCodeChange = async (value: string) => {
    const cleaned =
      countryCode === "MX"
        ? value.replace(/\D/g, "").slice(0, 5)
        : value.replace(/[^\d-]/g, "").slice(0, 10);

    setPostalCode(cleaned);
    setZipHint(null);
    setFieldErrors((prev) => {
      if (!prev.postalCode) return prev;
      const next = { ...prev };
      delete next.postalCode;
      return next;
    });

    if (!isValidPostalCode(cleaned, countryCode)) return;

    const reqId = ++zipRequestId.current;
    setZipLoading(true);
    const result = await lookupPostalCode(cleaned, countryCode);
    if (reqId !== zipRequestId.current) return;
    setZipLoading(false);

    if (result) {
      setStateName(result.state);
      setCity(result.city);
      setAvailableColonias(result.colonias);
      setColonia(result.colonias[0] ?? "Centro");
      setZipHint(
        locale === "es"
          ? `Autocompletado: ${result.city}, ${result.state}`
          : `Auto-filled: ${result.city}, ${result.state}`
      );
    }
  };

  const resetForm = () => {
    setLabel("Casa");
    setPhoneCode("+52");
    setPhone("");
    setCountryCode("MX");
    setPostalCode("");
    setStateName(GEO_DATA.MX.states[0].name);
    setCity(GEO_DATA.MX.states[0].cities[0]);
    setAvailableColonias(["Centro", "Zona Metropolitana"]);
    setColonia("Centro");
    setStreet("");
    setZipHint(null);
    setFieldErrors({});
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!isValidPostalCode(postalCode, countryCode)) {
      errors.postalCode =
        locale === "es"
          ? countryCode === "MX"
            ? "Código postal inválido (5 dígitos)"
            : "Código postal inválido"
          : "Invalid postal code";
    }
    if (!street.trim()) {
      errors.street =
        locale === "es"
          ? "Ingresa tu calle y número"
          : "Enter your street and number";
    }
    if (phone.replace(/\D/g, "").length < 7) {
      errors.phone =
        locale === "es"
          ? "Ingresa un teléfono válido"
          : "Enter a valid phone number";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    addAddress({
      label: label.trim() || "Casa",
      recipientName: user.fullName,
      street: colonia ? `${street.trim()}, Col. ${colonia}` : street.trim(),
      city,
      state: stateName,
      postalCode: postalCode.trim(),
      country: countryCode === "MX" ? "México" : "United States",
      phone: `${phoneCode} ${phone.trim()}`,
      isDefault: user.addresses.length === 0,
    });

    toast.success(locale === "es" ? "Dirección guardada" : "Address saved");
    setShowForm(false);
    resetForm();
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
          onSubmit={handleAddAddress}
          className="grid grid-cols-1 gap-4 rounded-3xl border border-[#E7E2DA] bg-white p-6 shadow-sm sm:grid-cols-2"
        >
          <Input
            label={
              locale === "es"
                ? "Etiqueta (Casa, Oficina)"
                : "Label (Home, Office)"
            }
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
              {locale === "es" ? "Teléfono" : "Phone"}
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
              <input
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/[^\d\s-]/g, ""));
                  setFieldErrors((prev) => {
                    if (!prev.phone) return prev;
                    const next = { ...prev };
                    delete next.phone;
                    return next;
                  });
                }}
                placeholder="55 1234 5678"
                className="h-11 flex-1 min-w-0 rounded-xl border border-[#E7E2DA] bg-white/80 px-4 text-sm text-[#1C1917] placeholder:text-[#78716C]/70 focus:border-[#C67D53] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C67D53]/20"
              />
            </div>
            {fieldErrors.phone && (
              <p className="text-xs text-rose-600">{fieldErrors.phone}</p>
            )}
          </div>

          <div className="sm:col-span-2 rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-4 sm:p-5 space-y-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C67D53]">
              <MapPin className="h-3.5 w-3.5" />
              {locale === "es"
                ? "Ingresa tu Código Postal para autocompletar"
                : "Enter Postal Code to auto-fill location"}
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label={locale === "es" ? "País" : "Country"}
                value={countryCode}
                onChange={(val) =>
                  handleCountryChange(val as SupportedCountry)
                }
                searchable={false}
                options={[
                  { value: "MX", label: "México" },
                  { value: "US", label: "United States" },
                ]}
              />

              <div>
                <div className="relative">
                  <Input
                    label={t.store.postalCode}
                    value={postalCode}
                    error={fieldErrors.postalCode}
                    onChange={(e) => handlePostalCodeChange(e.target.value)}
                    placeholder={currentGeo.zipPlaceholder}
                  />
                  {zipLoading && (
                    <Loader2 className="absolute right-3 top-9 h-4 w-4 animate-spin text-[#C67D53]" />
                  )}
                </div>
                {zipHint && (
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                    <Check className="h-3 w-3" />
                    {zipHint}
                  </p>
                )}
              </div>

              <Select
                label={locale === "es" ? "Estado" : "State"}
                value={stateName}
                onChange={handleStateChange}
                options={currentGeo.states.map((st) => ({
                  value: st.name,
                  label: st.name,
                }))}
              />

              <Select
                label={locale === "es" ? "Ciudad / Alcaldía" : "City"}
                value={city}
                onChange={setCity}
                options={cityOptions.map((c) => ({ value: c, label: c }))}
              />

              <Select
                label={locale === "es" ? "Colonia / Zona" : "Neighborhood"}
                value={colonia}
                onChange={setColonia}
                options={coloniaOptions.map((col) => ({
                  value: col,
                  label: col,
                }))}
              />

              <Input
                label={
                  locale === "es" ? "Calle y número" : "Street & Number"
                }
                value={street}
                error={fieldErrors.street}
                onChange={(e) => {
                  setStreet(e.target.value);
                  setFieldErrors((prev) => {
                    if (!prev.street) return prev;
                    const next = { ...prev };
                    delete next.street;
                    return next;
                  });
                }}
                placeholder="Calle Colima 224"
              />
            </div>
          </div>

          <div className="sm:col-span-2 flex gap-3">
            <Button type="submit" variant="terracotta" size="md">
              {t.admin.save}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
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
