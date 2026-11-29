"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SHIPPING_ZONES, STORE_CONFIG } from "@/data/catalog";
import { formatMoney, useAtelierStore } from "@/store/useAtelierStore";
import { TRANSLATIONS } from "@/i18n/translations";
import { CheckoutSummary } from "@/components/CheckoutSummary";
import { CheckoutPayment } from "@/components/CheckoutPayment";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const { locale, currency, cart, splitMixedShipping, clearCart } = useAtelierStore();
  const t = TRANSLATIONS[locale];

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [zoneId, setZoneId] = useState("uyo");
  const [address, setAddress] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"paystack" | "bank" | "cod">("paystack");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<string | null>(null);

  const zone = SHIPPING_ZONES.find((z) => z.id === zoneId) || SHIPPING_ZONES[0];
  const hasMto = cart.some((i) => i.fulfillment !== "ready-to-wear");
  const hasRtw = cart.some((i) => i.fulfillment === "ready-to-wear");
  const mult = hasMto && hasRtw && splitMixedShipping ? 2 : 1;

  const subNgn = cart.reduce((s, i) => s + i.unitNgn * i.quantity, 0);
  const subUsd = cart.reduce((s, i) => s + i.unitUsd * i.quantity, 0);
  const pct = STORE_CONFIG.promoCodes[appliedPromo.toUpperCase()] || 0;
  const totalNgn = Math.max(0, subNgn + zone.feeNgn * mult - Math.round((subNgn * pct) / 100));
  const totalUsd = Math.max(0, subUsd + zone.feeUsd * mult - Math.round((subUsd * pct) / 100));
  const codAllowed = zone.codEligible && !hasMto && subNgn <= 250000;

  useEffect(() => {
    const ref = searchParams.get("verify");
    if (!ref) return;
    const tok = localStorage.getItem("atelier_pending_token") || "";
    fetch("/api/checkout/paystack/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference: ref, orderToken: tok }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.verified) {
          setConfirmedOrder(d.orderNumber);
          setStep(3);
          clearCart();
        }
      })
      .catch(() => {});
  }, [searchParams, clearCart]);

  function finish(orderNumber: string, orderToken?: string) {
    if (orderToken) {
      localStorage.setItem("atelier_last_order", JSON.stringify({ orderNumber, orderToken }));
    }
    setConfirmedOrder(orderNumber);
    setStep(3);
    clearCart();
  }

  async function handlePayment() {
    setErrorMsg("");
    if (!consent) { setErrorMsg(t.errors.consent); return; }
    setLoading(true);
    const payload = {
      locale, currency, customerName: fullName, customerPhone: phone,
      customerEmail: email, zoneId, deliveryAddress: address,
      promoCode: appliedPromo, splitMixedShipping, consentAccepted: consent,
      items: cart.map((c) => ({
        productId: c.productId, fulfillment: c.fulfillment, fabricId: c.fabricId,
        sizeLabel: c.sizeLabel, measurements: c.measurements,
        measurementsLater: c.measurementsLater, quantity: c.quantity,
      })),
    };

    try {
      if (paymentMethod === "paystack") {
        const res = await fetch("/api/checkout/paystack/init", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || t.errors.paymentFailed);
        localStorage.setItem("atelier_pending_token", data.orderToken);
        window.location.href = data.authorizationUrl;
        return;
      }

      if (paymentMethod === "bank") {
        if (!proofFile) throw new Error(t.errors.proofRequired);
        const form = new FormData();
        form.append("payload", JSON.stringify(payload));
        form.append("proof", proofFile);
        const res = await fetch("/api/checkout/bank-transfer", { method: "POST", body: form });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || t.errors.proofRequired);
        setLoading(false);
        finish(data.orderNumber, data.orderToken);
        return;
      }

      const res = await fetch("/api/checkout/cod", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "COD_ERROR");
      setLoading(false);
      finish(data.orderNumber, data.orderToken);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.errors.paymentFailed);
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between rounded-lg bg-white p-4 shadow-sm">
        {t.checkout.steps.map((label, idx) => (
          <div key={label} className="flex flex-1 items-center gap-2 text-xs sm:text-sm">
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-bold ${idx <= step ? "bg-atelier-black text-atelier-gold" : "bg-atelier-sand"}`}>
              {idx + 1}
            </span>
            <span className={idx <= step ? "font-bold" : "opacity-60"}>{label}</span>
          </div>
        ))}
      </div>

      {step === 3 && confirmedOrder ? (
        <div className="mx-auto max-w-xl rounded-xl border-2 border-atelier-gold bg-white p-8 text-center">
          <h1 className="font-serif text-3xl font-bold">{t.checkout.successTitle}</h1>
          <p className="mt-3 text-sm">{t.checkout.successSubtitle}</p>
          <p className="mt-4 font-serif text-2xl font-bold text-atelier-goldDark">{confirmedOrder}</p>
          <Link href="/track-order" className="btn-primary mt-6 inline-flex">{t.nav.trackOrder}</Link>
        </div>
      ) : cart.length === 0 ? (
        <div className="py-16 text-center">
          <p>{t.cart.empty}</p>
          <Link href="/shop" className="btn-primary mt-4">{t.cart.continueShopping}</Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {step === 1 ? (
              <div className="rounded-xl border border-atelier-sand bg-white p-6 space-y-4">
                <p className="inline-block rounded bg-atelier-gold/20 px-3 py-1 text-xs font-bold">{t.checkout.guestBadge}</p>
                <input placeholder={`${t.checkout.fullName} *`} value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded border border-atelier-sand px-3 py-2.5 text-sm" />
                <input placeholder={`${t.checkout.phone} *`} value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded border border-atelier-sand px-3 py-2.5 text-sm" />
                <input type="email" placeholder={`${t.checkout.email} *`} value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded border border-atelier-sand px-3 py-2.5 text-sm" />
                <select value={zoneId} onChange={(e) => setZoneId(e.target.value)} className="w-full rounded border border-atelier-sand px-3 py-2.5 text-sm">
                  {SHIPPING_ZONES.map((z) => (
                    <option key={z.id} value={z.id}>
                      {locale === "fr" ? z.labelFr : z.labelEn} — {formatMoney(z.feeNgn, z.feeUsd, currency)}
                    </option>
                  ))}
                </select>
                <textarea rows={2} placeholder={`${t.checkout.address} *`} value={address} onChange={(e) => setAddress(e.target.value)} className="w-full rounded border border-atelier-sand px-3 py-2.5 text-sm" />
                {errorMsg && <p className="text-sm font-semibold text-red-600">{errorMsg}</p>}
                <button
                  type="button"
                  onClick={() => {
                    if (!fullName || !phone || !email || !address) { setErrorMsg(t.errors.required); return; }
                    setErrorMsg(""); setStep(2);
                  }}
                  className="btn-gold w-full"
                >
                  {locale === "fr" ? "Continuer →" : "Continue to Payment →"}
                </button>
              </div>
            ) : (
              <CheckoutPayment
                paymentMethod={paymentMethod}
                setPaymentMethod={setPaymentMethod}
                codAllowed={codAllowed}
                setProofFile={setProofFile}
                consent={consent}
                setConsent={setConsent}
                loading={loading}
                errorMsg={errorMsg}
                totalNgn={totalNgn}
                totalUsd={totalUsd}
                onBack={() => setStep(1)}
                onSubmit={handlePayment}
              />
            )}
          </div>
          <CheckoutSummary
            zoneId={zoneId}
            promoInput={promoInput}
            setPromoInput={setPromoInput}
            appliedPromo={appliedPromo}
            setAppliedPromo={setAppliedPromo}
          />
        </div>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}