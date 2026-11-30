"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2, MapPin } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { useTranslation } from "@/i18n/useTranslation";
import {
  GEO_DATA,
  PHONE_COUNTRIES,
  type SupportedCountry,
} from "@/data/geoData";

interface ShippingFormProps {
  recipientName: string;
  setRecipientName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  phoneCode: string;
  setPhoneCode: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  countryCode: SupportedCountry;
  onCountryChange: (c: SupportedCountry) => void;
  postalCode: string;
  onPostalCodeChange: (v: string) => void;
  zipLoading: boolean;
  zipHint: string | null;
  stateName: string;
  onStateChange: (s: string) => void;
  city: string;
  setCity: (c: string) => void;
  availableColonias: string[];
  colonia: string;
  setColonia: (c: string) => void;
  street: string;
  setStreet: (v: string) => void;
  sameAsShipping: boolean;
  setSameAsShipping: (v: boolean) => void;
  billingCountry: SupportedCountry;
  onBillingCountryChange: (c: SupportedCountry) => void;
  billingState: string;
  onBillingStateChange: (s: string) => void;
  billingCity: string;
  setBillingCity: (c: string) => void;
  billingZip: string;
  setBillingZip: (v: string) => void;
  billingStreet: string;
  setBillingStreet: (v: string) => void;
  taxId: string;
  setTaxId: (v: string) => void;
  fieldErrors: Record<string, string>;
}

export function ShippingForm(props: ShippingFormProps) {
  const { locale, t } = useTranslation();

  const currentGeo = GEO_DATA[props.countryCode];
  const currentStateObj =
    currentGeo.states.find((s) => s.name === props.stateName) ??
    currentGeo.states[0];

  const cityOptions = Array.from(
    new Set([
      ...(props.city ? [props.city] : []),
      ...currentStateObj.cities,
    ])
  );

  const coloniaOptions =
    props.availableColonias.length > 0
      ? props.availableColonias
      : ["Centro", "Zona Metropolitana"];

  const billingGeo = GEO_DATA[props.billingCountry];
  const billingStateObj =
    billingGeo.states.find((s) => s.name === props.billingState) ??
    billingGeo.states[0];

  return (
    <div className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 shadow-sm">
      <h2 className="font-serif text-xl font-medium text-[#1C1917]">
        1. {t.checkout.shippingTitle}
      </h2>

      {/* Contact Info */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label={t.auth.fullName}
          value={props.recipientName}
          error={props.fieldErrors.recipientName}
          onChange={(e) => props.setRecipientName(e.target.value)}
          placeholder="Mateo Rivera"
        />
        <Input
          label={t.auth.email}
          type="email"
          value={props.email}
          error={props.fieldErrors.email}
          onChange={(e) => props.setEmail(e.target.value)}
          placeholder="correo@ejemplo.com"
        />

        {/* Phone with Country Lada Select */}
        <div className="sm:col-span-2 flex flex-col gap-1.5">
          <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
            {locale === "es" ? "Teléfono de contacto" : "Contact Phone"}
          </label>
          <div className="flex gap-2">
            <select
              value={props.phoneCode}
              onChange={(e) => props.setPhoneCode(e.target.value)}
              className="h-11 w-36 shrink-0 rounded-xl border border-[#E7E2DA] bg-white px-2.5 text-xs font-semibold text-[#1C1917] focus:border-[#C67D53] focus:outline-none"
            >
              {PHONE_COUNTRIES.map((pc) => (
                <option key={pc.code} value={pc.code}>
                  {pc.label}
                </option>
              ))}
            </select>
            <input
              type="tel"
              value={props.phone}
              onChange={(e) =>
                props.setPhone(e.target.value.replace(/[^\d\s-]/g, ""))
              }
              placeholder="55 1234 5678"
              className="h-11 flex-1 rounded-xl border border-[#E7E2DA] bg-white/80 px-4 text-sm text-[#1C1917] placeholder:text-[#78716C]/70 focus:border-[#C67D53] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C67D53]/20"
            />
          </div>
          {props.fieldErrors.phone && (
            <p className="text-xs text-rose-600">{props.fieldErrors.phone}</p>
          )}
        </div>
      </div>

      {/* Priority ZIP-First Address Block */}
      <div className="mt-6 rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-4 sm:p-5 space-y-4">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C67D53]">
          <MapPin className="h-3.5 w-3.5" />
          {locale === "es"
            ? "Ingresa tu Código Postal para autocompletar"
            : "Enter Postal Code to auto-fill location"}
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Country Select */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
              {locale === "es" ? "País" : "Country"}
            </label>
            <select
              value={props.countryCode}
              onChange={(e) =>
                props.onCountryChange(e.target.value as SupportedCountry)
              }
              className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-3 text-sm text-[#1C1917] focus:border-[#C67D53] focus:outline-none"
            >
              <option value="MX">México</option>
              <option value="US">United States</option>
            </select>
          </div>

          {/* Postal Code Priority Input */}
          <div>
            <div className="relative">
              <Input
                label={t.store.postalCode}
                value={props.postalCode}
                error={props.fieldErrors.postalCode}
                onChange={(e) => props.onPostalCodeChange(e.target.value)}
                placeholder={currentGeo.zipPlaceholder}
              />
              {props.zipLoading && (
                <Loader2 className="absolute right-3 top-9 h-4 w-4 animate-spin text-[#C67D53]" />
              )}
            </div>
            {props.zipHint && (
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                <Check className="h-3 w-3" />
                {props.zipHint}
              </p>
            )}
          </div>

          {/* State Select */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
              {locale === "es" ? "Estado" : "State"}
            </label>
            <select
              value={props.stateName}
              onChange={(e) => props.onStateChange(e.target.value)}
              className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-3 text-sm text-[#1C1917] focus:border-[#C67D53] focus:outline-none"
            >
              {currentGeo.states.map((st) => (
                <option key={st.name} value={st.name}>
                  {st.name}
                </option>
              ))}
            </select>
          </div>

          {/* City Select */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
              {locale === "es" ? "Ciudad / Alcaldía" : "City"}
            </label>
            <select
              value={props.city}
              onChange={(e) => props.setCity(e.target.value)}
              className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-3 text-sm text-[#1C1917] focus:border-[#C67D53] focus:outline-none"
            >
              {cityOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Colonia / Neighborhood Select */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
              {locale === "es" ? "Colonia / Zona" : "Neighborhood"}
            </label>
            <select
              value={props.colonia}
              onChange={(e) => props.setColonia(e.target.value)}
              className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-3 text-sm text-[#1C1917] focus:border-[#C67D53] focus:outline-none"
            >
              {coloniaOptions.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>

          {/* Street & Number */}
          <Input
            label={locale === "es" ? "Calle y número" : "Street & Number"}
            value={props.street}
            error={props.fieldErrors.street}
            onChange={(e) => props.setStreet(e.target.value)}
            placeholder="Calle Colima 224"
          />
        </div>
      </div>

      {/* Billing Address Toggle */}
      <div className="mt-6 border-t border-[#E7E2DA] pt-5">
        <label className="flex items-center gap-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={props.sameAsShipping}
            onChange={(e) => props.setSameAsShipping(e.target.checked)}
            className="h-4 w-4 accent-[#C67D53] rounded cursor-pointer"
          />
          <span className="text-xs font-medium text-[#1C1917]">
            {locale === "es"
              ? "Usar la misma dirección de envío para facturación"
              : "Billing address is the same as shipping address"}
          </span>
        </label>

        <AnimatePresence>
          {!props.sameAsShipping && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-4 grid grid-cols-1 gap-4 rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                    {locale === "es" ? "País (Facturación)" : "Billing Country"}
                  </label>
                  <select
                    value={props.billingCountry}
                    onChange={(e) =>
                      props.onBillingCountryChange(
                        e.target.value as SupportedCountry
                      )
                    }
                    className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-3 text-sm text-[#1C1917]"
                  >
                    <option value="MX">México</option>
                    <option value="US">United States</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                    {locale === "es" ? "Estado" : "State"}
                  </label>
                  <select
                    value={props.billingState}
                    onChange={(e) => props.onBillingStateChange(e.target.value)}
                    className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-3 text-sm text-[#1C1917]"
                  >
                    {billingGeo.states.map((st) => (
                      <option key={st.name} value={st.name}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                    {locale === "es" ? "Ciudad" : "City"}
                  </label>
                  <select
                    value={props.billingCity}
                    onChange={(e) => props.setBillingCity(e.target.value)}
                    className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-3 text-sm text-[#1C1917]"
                  >
                    {billingStateObj.cities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  label={t.store.postalCode}
                  value={props.billingZip}
                  error={props.fieldErrors.billingZip}
                  onChange={(e) => props.setBillingZip(e.target.value)}
                  placeholder={billingGeo.zipPlaceholder}
                />
                <Input
                  label={locale === "es" ? "Dirección fiscal" : "Billing Street"}
                  value={props.billingStreet}
                  error={props.fieldErrors.billingStreet}
                  onChange={(e) => props.setBillingStreet(e.target.value)}
                />
                <Input
                  label={
                    locale === "es"
                      ? "RFC / Tax ID (opcional)"
                      : "Tax ID (optional)"
                  }
                  value={props.taxId}
                  onChange={(e) => props.setTaxId(e.target.value.toUpperCase())}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
