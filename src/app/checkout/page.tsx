"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SHIPPING_ZONES, STORE_CONFIG } from "@/data/catalog";
import { formatMoney, useAtelierStore } from "@/store/useAtelierStore";
import { TRANSLATIONS } from "@/i18n/translations";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const {
    locale,
    currency,
    cart,
    splitMixedShipping,
    clearCart,
  } = useAtelierStore();
  const t = TRANSLATIONS[locale];

  const [step, setStep] = useState<1 | 2 | 3>(1); // 1=Details, 2=Payment, 3=Done
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [zoneId, setZoneId] = useState<string>("uyo");
  const [address, setAddress] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"paystack" | "bank" | "cod">("paystack");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<string | null>(null);

  const selectedZone = SHIPPING_ZONES.find((z) => z.id === zoneId) || SHIPPING_ZONES[0];
  const hasMto = cart.some((i) => i.fulfillment !== "ready-to-wear");
  const hasRtw = cart.some((i) => i.fulfillment === "ready-to-wear");
  const shippingMultiplier = hasMto && hasRtw && splitMixedShipping ? 2 : 1;

  const subtotalNgn = cart.reduce((s, i) => s + i.unitNgn * i.quantity, 0);
  const subtotalUsd = cart.reduce((s, i) => s + i.unitUsd * i.quantity, 0);
  const deliveryNgn = selectedZone.feeNgn * shippingMultiplier;
  const deliveryUsd = selectedZone.feeUsd * shippingMultiplier;

  const promoPct = STORE_CONFIG.promoCodes[appliedPromo.toUpperCase()] || 0;
  const discountNgn = Math.round((subtotalNgn * promoPct) / 100);
  const discountUsd = Math.round((subtotalUsd * promoPct) / 100);

  const totalNgn = Math.max(0, subtotalNgn + deliveryNgn - discountNgn);
  const totalUsd = Math.max(0, subtotalUsd + deliveryUsd - discountUsd);
  const codAllowed = selectedZone.codEligible && !hasMto && subtotalNgn <= 250000;

  // Handle redirect callback verification if Paystack opened redirect page
  useEffect(() => {
    const ref = searchParams.get("verify");
    if (!ref) return;
    const savedTok = localStorage.getItem("atelier_pending_token") || "";
    fetch("/api/checkout/paystack/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference: ref, orderToken: savedTok }),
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

  function buildPayload() {
    return {
      locale,
      currency,
      customerName: fullName,
      customerPhone: phone,
      customerEmail: email,
      zoneId,
      deliveryAddress: address,
      promoCode: appliedPromo,
      splitMixedShipping,
      consentAccepted: consent,
      items: cart.map((c) => ({
        productId: c.productId,
        fulfillment: c.fulfillment,
        fabricId: c.fabricId,
        sizeLabel: c.sizeLabel,
        measurements: c.measurements,
        measurementsLater: c.measurementsLater,
        quantity: c.quantity,
      })),
    };
  }

  function finishSuccess(orderNumber: string, orderToken?: string) {
    if (orderToken) {
      localStorage.setItem(
        "atelier_last_order",
        JSON.stringify({ orderNumber, orderToken })
      );
    }
    setConfirmedOrder(orderNumber);
    setStep(3);
    clearCart();
  }

  async function submitPayment() {
    setErrorMsg("");
    if (!consent) {
      setErrorMsg(t.errors.consent);
      return;
    }
    setLoading(true);

    try {
      if (paymentMethod === "paystack") {
        const res = await fetch("/api/checkout/paystack/init", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildPayload()),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || t.errors.paymentFailed);

        localStorage.setItem("atelier_pending_token", data.orderToken);
        localStorage.setItem(
          "atelier_last_order",
          JSON.stringify({ orderNumber: data.orderNumber, orderToken: data.orderToken })
        );

        const PaystackPop = (
          window as unknown as {
            PaystackPop?: new () => {
              resumeTransaction: (
                code: string,
                cb: { onSuccess: (tx: { reference: string }) => void; onCancel: () => void }
              ) => void;
            };
          }
        ).PaystackPop;

        if (PaystackPop && data.accessCode) {
          const popup = new PaystackPop();
          popup.resumeTransaction(data.accessCode, {
            onSuccess: async (tx) => {
              const vRes = await fetch("/api/checkout/paystack/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  reference: tx.reference,
                  orderToken: data.orderToken,
                }),
              });
              const vData = await vRes.json();
              setLoading(false);
              if (vData.verified) {
                finishSuccess(vData.orderNumber, data.orderToken);
              } else {
                setErrorMsg(t.errors.paymentFailed);
              }
            },
            onCancel: () => setLoading(false),
          });
        } else {
          window.location.href = data.authorizationUrl;
        }
        return;
      }

      if (paymentMethod === "bank") {
        if (!proofFile) {
          setErrorMsg(t.errors.proofRequired);
          setLoading(false);
          return;
        }
        const form = new FormData();
        form.append("payload", JSON.stringify(buildPayload()));
        form.append("proof", proofFile);
        const res = await fetch("/api/checkout/bank-transfer", { method: "POST", body: form });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || t.errors.proofRequired);
        setLoading(false);
        finishSuccess(data.orderNumber, data.orderToken);
        return;
      }

      if (paymentMethod === "cod") {
        const res = await fetch("/api/checkout/cod", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildPayload()),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "COD_ERROR");
        setLoading(false);
        finishSuccess(data.orderNumber, data.orderToken);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.errors.paymentFailed);
      setLoading(false);
    }
  }

  const activeIndex = step === 1 ? 1 : step === 2 ? 2 : 3;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {/* Progress Bar */}
      <div className="mb-8 flex items-center justify-between rounded-lg bg-white p-4 shadow-sm">
        {t.checkout.steps.map((label, idx) => (
          <div key={label} className="flex flex-1 items-center gap-2 text-xs sm:text-sm">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-bold ${
                idx <= activeIndex
                  ? "bg-atelier-black text-atelier-gold"
                  : "bg-atelier-sand text-atelier-charcoal"
              }`}
            >
              {idx + 1}
            </span>
            <span className={idx <= activeIndex ? "font-bold" : "opacity-60"}>{label}</span>
          </div>
        ))}
      </div>

      {/* Step 3: Done */}
      {step === 3 && confirmedOrder ? (
        <div className="mx-auto max-w-xl rounded-xl border-2 border-atelier-gold bg-white p-8 text-center">
          <h1 className="font-serif text-3xl font-bold">{t.checkout.successTitle}</h1>
          <p className="mt-3 text-sm text-atelier-charcoal/80">{t.checkout.successSubtitle}</p>
          <div className="mt-5 rounded-md bg-atelier-cream p-4">
            <p className="text-xs uppercase tracking-wider">{t.checkout.orderNumberLabel}</p>
            <p className="mt-1 font-serif text-2xl font-bold text-atelier-goldDark">
              {confirmedOrder}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/track-order" className="btn-primary">
              {t.nav.trackOrder}
            </Link>
            <a
              href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                `Hello Atelier Fashion, I just placed order ${confirmedOrder}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="btn-gold"
            >
              WhatsApp Studio
            </a>
          </div>
        </div>
      ) : cart.length === 0 ? (
        <div className="py-16 text-center">
          <p>{t.cart.empty}</p>
          <Link href="/shop" className="btn-primary mt-4">
            {t.cart.continueShopping}
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left Form */}
          <div className="space-y-6 lg:col-span-2">
            {step === 1 ? (
              <div className="rounded-xl border border-atelier-sand bg-white p-6">
                <p className="mb-4 inline-block rounded bg-atelier-gold/20 px-3 py-1 text-xs font-bold">
                  {t.checkout.guestBadge}
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold">{t.checkout.fullName} *</label>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1 w-full rounded border border-atelier-sand px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold">{t.checkout.phone} *</label>
                    <input
                      required
                      placeholder="+234..."
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full rounded border border-atelier-sand px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold">{t.checkout.email} *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1 w-full rounded border border-atelier-sand px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold">{t.checkout.zone} *</label>
                    <select
                      value={zoneId}
                      onChange={(e) => setZoneId(e.target.value)}
                      className="mt-1 w-full rounded border border-atelier-sand px-3 py-2.5 text-sm"
                    >
                      {SHIPPING_ZONES.map((z) => (
                        <option key={z.id} value={z.id}>
                          {locale === "fr" ? z.labelFr : z.labelEn} —{" "}
                          {formatMoney(z.feeNgn, z.feeUsd, currency)} (
                          {locale === "fr" ? z.etaFr : z.etaEn})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold">{t.checkout.address} *</label>
                    <textarea
                      rows={2}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="mt-1 w-full rounded border border-atelier-sand px-3 py-2.5 text-sm"
                    />
                  </div>
                </div>

                {errorMsg && <p className="mt-3 text-sm font-semibold text-red-600">{errorMsg}</p>}

                <button
                  type="button"
                  onClick={() => {
                    if (!fullName.trim() || !phone.trim() || !email.trim() || !address.trim()) {
                      setErrorMsg(t.errors.required);
                      return;
                    }
                    setErrorMsg("");
                    setStep(2);
                  }}
                  className="btn-gold mt-6 w-full"
                >
                  {locale === "fr" ? "Continuer vers le paiement →" : "Continue to Payment →"}
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-atelier-sand bg-white p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-serif text-xl font-bold">{t.checkout.paymentMethod}</h2>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-bold underline"
                  >
                    {locale === "fr" ? "← Modifier adresse" : "← Edit Details"}
                  </button>
                </div>

                {/* 1. Paystack */}
                <label className="mb-3 block cursor-pointer rounded-lg border-2 border-atelier-sand p-4 has-[:checked]:border-atelier-black has-[:checked]:bg-atelier-cream/50">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="pm"
                      checked={paymentMethod === "paystack"}
                      onChange={() => setPaymentMethod("paystack")}
                    />
                    <div>
                      <p className="font-bold">{t.checkout.paystackBtn}</p>
                      <p className="text-xs text-atelier-charcoal/70">{t.checkout.paystackDesc}</p>
                      {currency === "USD" && (
                        <p className="mt-1 text-[11px] text-amber-800">
                          {t.checkout.paystackUsdNote}
                        </p>
                      )}
                    </div>
                  </div>
                </label>

                {/* 2. Bank Transfer */}
                <label className="mb-3 block cursor-pointer rounded-lg border-2 border-atelier-sand p-4 has-[:checked]:border-atelier-black has-[:checked]:bg-atelier-cream/50">
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="pm"
                      checked={paymentMethod === "bank"}
                      onChange={() => setPaymentMethod("bank")}
                      className="mt-1"
                    />
                    <div className="w-full">
                      <p className="font-bold">{locale === "fr" ? "Virement bancaire" : "Bank Transfer"}</p>
                      <p className="text-xs text-atelier-charcoal/70">{t.checkout.bankDesc}</p>
                      {paymentMethod === "bank" && (
                        <div className="mt-3 space-y-2 rounded bg-white p-3 text-xs">
                          <p><strong>Bank:</strong> {STORE_CONFIG.bankDetails.bankName}</p>
                          <p><strong>Account Name:</strong> {STORE_CONFIG.bankDetails.accountName}</p>
                          <p><strong>Account Number:</strong> {STORE_CONFIG.bankDetails.accountNumber}</p>
                          <p className="text-atelier-charcoal/70">
                            {locale === "fr"
                              ? STORE_CONFIG.bankDetails.usdNoteFr
                              : STORE_CONFIG.bankDetails.usdNoteEn}
                          </p>
                          <label className="mt-2 block font-bold">{t.checkout.uploadProof}</label>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,application/pdf"
                            onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                            className="w-full text-xs"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </label>

                {/* 3. Pay on Delivery */}
                <label
                  className={`mb-4 block rounded-lg border-2 p-4 ${
                    codAllowed
                      ? "cursor-pointer border-atelier-sand has-[:checked]:border-atelier-black"
                      : "cursor-not-allowed border-atelier-sand/50 opacity-50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="pm"
                      disabled={!codAllowed}
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                      className="mt-1"
                    />
                    <div>
                      <p className="font-bold">
                        {locale === "fr" ? "Paiement à la livraison" : "Pay on Delivery"}
                      </p>
                      <p className="text-xs text-atelier-charcoal/70">
                        {codAllowed ? t.checkout.codDesc : t.checkout.codIneligible}
                      </p>
                    </div>
                  </div>
                </label>

                {/* Legal Consent */}
                <label className="flex cursor-pointer items-start gap-2.5 rounded-md bg-atelier-cream p-3 text-xs">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>{t.checkout.consentLabel}</span>
                </label>

                {errorMsg && <p className="mt-3 text-sm font-semibold text-red-600">{errorMsg}</p>}

                <button
                  type="button"
                  disabled={loading}
                  onClick={submitPayment}
                  className="btn-gold mt-5 w-full"
                >
                  {loading
                    ? "..."
                    : paymentMethod === "paystack"
                    ? `${t.checkout.paystackBtn} (${formatMoney(totalNgn, totalUsd, currency)})`
                    : paymentMethod === "bank"
                    ? t.checkout.bankBtn
                    : t.checkout.codBtn}
                </button>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="h-fit rounded-xl border border-atelier-sand bg-white p-5">
            <h3 className="font-serif text-lg font-bold">
              {locale === "fr" ? "Résumé" : "Order Summary"}
            </h3>
            <div className="mt-3 space-y-2 border-b border-atelier-sand pb-3 text-xs">
              {cart.map((item) => (
                <div key={item.lineId} className="flex justify-betw