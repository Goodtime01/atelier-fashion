"use client";

import Link from "next/link";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { formatMoney, useAtelierStore } from "@/store/useAtelierStore";
import { TRANSLATIONS } from "@/i18n/translations";

export function CartDrawer() {
  const {
    locale,
    currency,
    cart,
    isCartOpen,
    splitMixedShipping,
    closeCart,
    removeFromCart,
    updateQty,
    setSplitMixedShipping,
  } = useAtelierStore();

  const t = TRANSLATIONS[locale];
  if (!isCartOpen) return null;

  const subtotalNgn = cart.reduce((sum, i) => sum + i.unitNgn * i.quantity, 0);
  const subtotalUsd = cart.reduce((sum, i) => sum + i.unitUsd * i.quantity, 0);

  const hasMto = cart.some((i) => i.fulfillment !== "ready-to-wear");
  const hasRtw = cart.some((i) => i.fulfillment === "ready-to-wear");
  const isMixed = hasMto && hasRtw;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col bg-atelier-cream shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-atelier-sand px-5 py-4">
          <h2 className="font-serif text-xl font-bold">
            {t.cart.title} ({cart.reduce((a, b) => a + b.quantity, 0)})
          </h2>
          <button
            type="button"
            onClick={closeCart}
            className="rounded-md p-2 hover:bg-atelier-sand"
            aria-label="Close"
          >
            <X size={22} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {cart.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-base text-atelier-charcoal/80">{t.cart.empty}</p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="btn-primary mt-5 inline-flex"
              >
                {t.cart.continueShopping}
              </Link>
            </div>
          ) : (
            <>
              {cart.map((item) => (
                <div
                  key={item.lineId}
                  className="flex gap-3 rounded-lg border border-atelier-sand bg-white p-3"
                >
                  <img
                    src={item.image}
                    alt={locale === "fr" ? item.nameFr : item.nameEn}
                    className="h-24 w-20 rounded object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold leading-snug">
                          {locale === "fr" ? item.nameFr : item.nameEn}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.lineId)}
                          className="text-red-600 hover:text-red-800"
                          aria-label={t.cart.remove}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-atelier-goldDark">
                        {item.fulfillment === "ready-to-wear"
                          ? t.badges.rtw
                          : item.fulfillment === "custom"
                          ? t.badges.custom
                          : t.badges.mto}
                      </p>
                      <p className="text-xs text-atelier-charcoal/70">
                        {locale === "fr" ? item.fabricNameFr : item.fabricNameEn} •{" "}
                        {item.measurementsLater
                          ? locale === "fr"
                            ? "Mesures WhatsApp (24h)"
                            : "Measurements via WhatsApp"
                          : item.sizeLabel}
                      </p>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded border border-atelier-sand">
                        <button
                          type="button"
                          onClick={() => updateQty(item.lineId, item.quantity - 1)}
                          className="px-2.5 py-1.5 hover:bg-atelier-sand"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="px-3 text-sm font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.lineId, item.quantity + 1)}
                          className="px-2.5 py-1.5 hover:bg-atelier-sand"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <span className="text-sm font-bold">
                        {formatMoney(
                          item.unitNgn * item.quantity,
                          item.unitUsd * item.quantity,
                          currency
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Mixed Cart Delivery Selector */}
              {isMixed && (
                <div className="rounded-lg border border-atelier-gold bg-atelier-gold/10 p-3 text-xs">
                  <p className="font-bold text-atelier-black">{t.cart.mixedNotice}</p>
                  <label className="mt-2 flex cursor-pointer items-start gap-2">
                    <input
                      type="radio"
                      name="mixedShip"
                      checked={!splitMixedShipping}
                      onChange={() => setSplitMixedShipping(false)}
                      className="mt-0.5"
                    />
                    <span>{t.cart.shipTogether}</span>
                  </label>
                  <label className="mt-1.5 flex cursor-pointer items-start gap-2">
                    <input
                      type="radio"
                      name="mixedShip"
                      checked={splitMixedShipping}
                      onChange={() => setSplitMixedShipping(true)}
                      className="mt-0.5"
                    />
                    <span>{t.cart.shipSplit}</span>
                  </label>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-atelier-sand bg-white p-5">
            <div className="flex items-center justify-between text-base font-bold">
              <span>{t.cart.subtotal}</span>
              <span>{formatMoney(subtotalNgn, subtotalUsd, currency)}</span>
            </div>
            <p className="mt-1 text-xs text-atelier-charcoal/70">{t.cart.shippingNote}</p>
            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/checkout"
                onClick={closeCart}
                className="btn-gold w-full text-center"
              >
                {t.cart.checkout}
              </Link>
              <button
                type="button"
                onClick={closeCart}
                className="btn-outline w-full"
              >
                {t.cart.continueShopping}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}