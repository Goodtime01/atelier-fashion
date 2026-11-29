"use client";

import { STORE_CONFIG } from "@/data/catalog";
import { formatMoney, useAtelierStore } from "@/store/useAtelierStore";
import { TRANSLATIONS } from "@/i18n/translations";

interface Props {
  paymentMethod: "paystack" | "bank" | "cod";
  setPaymentMethod: (v: "paystack" | "bank" | "cod") => void;
  codAllowed: boolean;
  setProofFile: (f: File | null) => void;
  consent: boolean;
  setConsent: (v: boolean) => void;
  loading: boolean;
  errorMsg: string;
  totalNgn: number;
  totalUsd: number;
  onBack: () => void;
  onSubmit: () => void;
}

export function CheckoutPayment(props: Props) {
  const { locale, currency } = useAtelierStore();
  const t = TRANSLATIONS[locale];

  const btnText = props.loading
    ? "..."
    : props.paymentMethod === "paystack"
    ? `${t.checkout.paystackBtn} (${formatMoney(props.totalNgn, props.totalUsd, currency)})`
    : props.paymentMethod === "bank"
    ? t.checkout.bankBtn
    : t.checkout.codBtn;

  return (
    <div className="rounded-xl border border-atelier-sand bg-white p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-serif text-xl font-bold">{t.checkout.paymentMethod}</h2>
        <button type="button" onClick={props.onBack} className="text-xs font-bold underline">
          {locale === "fr" ? "← Modifier adresse" : "← Edit Details"}
        </button>
      </div>

      {/* 1. Paystack */}
      <label className="mb-3 block cursor-pointer rounded-lg border-2 border-atelier-sand p-4">
        <div className="flex items-center gap-3">
          <input
            type="radio"
            name="pm"
            checked={props.paymentMethod === "paystack"}
            onChange={() => props.setPaymentMethod("paystack")}
          />
          <div>
            <p className="font-bold">{t.checkout.paystackBtn}</p>
            <p className="text-xs text-atelier-charcoal/70">{t.checkout.paystackDesc}</p>
            {currency === "USD" && (
              <p className="mt-1 text-[11px] text-amber-800">{t.checkout.paystackUsdNote}</p>
            )}
          </div>
        </div>
      </label>

      {/* 2. Bank Transfer */}
      <label className="mb-3 block cursor-pointer rounded-lg border-2 border-atelier-sand p-4">
        <div className="flex items-start gap-3">
          <input
            type="radio"
            name="pm"
            checked={props.paymentMethod === "bank"}
            onChange={() => props.setPaymentMethod("bank")}
            className="mt-1"
          />
          <div className="w-full">
            <p className="font-bold">{locale === "fr" ? "Virement bancaire" : "Bank Transfer"}</p>
            <p className="text-xs text-atelier-charcoal/70">{t.checkout.bankDesc}</p>
            {props.paymentMethod === "bank" && (
              <div className="mt-3 space-y-2 rounded bg-atelier-cream/50 p-3 text-xs">
                <p><strong>Bank:</strong> {STORE_CONFIG.bankDetails.bankName}</p>
                <p><strong>Account Name:</strong> {STORE_CONFIG.bankDetails.accountName}</p>
                <p><strong>Account No:</strong> {STORE_CONFIG.bankDetails.accountNumber}</p>
                <label className="mt-2 block font-bold">{t.checkout.uploadProof}</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,application/pdf"
                  onChange={(e) => props.setProofFile(e.target.files?.[0] || null)}
                  className="w-full text-xs"
                />
              </div>
            )}
          </div>
        </div>
      </label>

      {/* 3. Pay on Delivery */}
      <label className={`mb-4 block rounded-lg border-2 border-atelier-sand p-4 ${!props.codAllowed ? "opacity-50" : "cursor-pointer"}`}>
        <div className="flex items-start gap-3">
          <input
            type="radio"
            name="pm"
            disabled={!props.codAllowed}
            checked={props.paymentMethod === "cod"}
            onChange={() => props.setPaymentMethod("cod")}
            className="mt-1"
          />
          <div>
            <p className="font-bold">{locale === "fr" ? "Paiement à la livraison" : "Pay on Delivery"}</p>
            <p className="text-xs text-atelier-charcoal/70">
              {props.codAllowed ? t.checkout.codDesc : t.checkout.codIneligible}
            </p>
          </div>
        </div>
      </label>

      <label className="flex cursor-pointer items-start gap-2.5 rounded-md bg-atelier-cream p-3 text-xs">
        <input
          type="checkbox"
          checked={props.consent}
          onChange={(e) => props.setConsent(e.target.checked)}
          className="mt-0.5"
        />
        <span>{t.checkout.consentLabel}</span>
      </label>

      {props.errorMsg && <p className="mt-3 text-sm font-semibold text-red-600">{props.errorMsg}</p>}

      <button
        type="button"
        disabled={props.loading}
        onClick={props.onSubmit}
        className="btn-gold mt-5 w-full"
      >
        {btnText}
      </button>
    </div>
  );
}