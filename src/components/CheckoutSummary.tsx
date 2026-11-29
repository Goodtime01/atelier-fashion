"use client";

import { SHIPPING_ZONES, STORE_CONFIG } from "@/data/catalog";
import { formatMoney, useAtelierStore } from "@/store/useAtelierStore";
import { TRANSLATIONS } from "@/i18n/translations";

interface Props {
  zoneId: string;
  promoInput: string;
  setPromoInput: (v: string) => void;
  appliedPromo: string;
  setAppliedPromo: (v: string) => void;
}

export function CheckoutSummary({
  zoneId,
  promoInput,
  setPromoInput,
  appliedPromo,
  setAppliedPromo,
}: Props) {
  const { locale, currency, cart, splitMixedShipping } = useAtelierStore();
  const t = TRANSLATIONS[locale];

  const zone = SHIPPING_ZONES.find((z) => z.id === zoneId) || SHIPPING_ZONES[0];
  const hasMto = cart.some((i) => i.fulfillment !== "ready-to-wear");
  const hasRtw = cart.some((i) => i.fulfillment === "ready-to-wear");
  const mult = hasMto && hasRtw && splitMixedShipping ? 2 : 1;

  const subNgn = cart.reduce((s, i) => s + i.unitNgn * i.quantity, 0);
  const subUsd = cart.reduce((s, i) => s + i.unitUsd * i.quantity, 0);
  const delNgn = zone.feeNgn * mult;
  const delUsd = zone.feeUsd * mult;

  const pct = STORE_CONFIG.promoCodes[appliedPromo.toUpperCase()] || 0;
  const discNgn = Math.round((subNgn * pct) / 100);
  const discUsd = Math.round((subUsd * pct) / 100);

  const totNgn = Math.max(0, subNgn + delNgn - discNgn);
  const totUsd = Math.max(0, subUsd + delUsd - discUsd);

  return (
    <div className="h-fit rounded-xl border border-atelier-sand bg-white p-5">
      <h3 className="font-serif text-lg font-bold">
        {locale === "fr" ? "Résumé" : "Order Summary"}
      </h3>
      <div className="mt-3 space-y-2 border-b border-atelier-sand pb-3 text-xs">
        {cart.map((item) => (
          <div key={item.lineId} className="flex justify-between gap-2">
            <span>{item.quantity}x {locale === "fr" ? item.nameFr : item.nameEn}</span>
            <span className="font-bold">
              {formatMoney(item.unitNgn * item.quantity, item.unitUsd * item.quantity, currency)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex gap-2">
        <input
          value={promoInput}
          onChange={(e) => setPromoInput(e.target.value)}
          placeholder={t.checkout.promo}
          className="w-full rounded border border-atelier-sand px-2.5 py-2 text-xs"
        />
        <button
          type="button"
          onClick={() => setAppliedPromo(promoInput.trim())}
          className="rounded bg-atelier-black px-3 text-xs font-bold text-atelier-cream"
        >
          {t.checkout.apply}
        </button>
      </div>

      <div className="mt-4 space-y-1.5 text-sm">
        <div className="flex justify-between">
          <span>{t.cart.subtotal}</span>
          <span>{formatMoney(subNgn, subUsd, currency)}</span>
        </div>
        <div className="flex justify-between">
          <span>{t.checkout.deliveryFee}</span>
          <span>{formatMoney(delNgn, delUsd, currency)}</span>
        </div>
        {discNgn > 0 && (
          <div className="flex justify-between text-emerald-700">
            <span>{t.checkout.discount}</span>
            <span>-{formatMoney(discNgn, discUsd, currency)}</span>
          </div>
        )}
        <div className="flex justify-between border-t border-atelier-sand pt-2 text-base font-bold">
          <span>{t.checkout.total}</span>
          <span>{formatMoney(totNgn, totUsd, currency)}</span>
        </div>
      </div>
    </div>
  );
}