"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { MessageCircle, Ruler } from "lucide-react";
import { PRODUCTS, STORE_CONFIG, type FulfillmentKey } from "@/data/catalog";
import { formatMoney, useAtelierStore } from "@/store/useAtelierStore";
import { TRANSLATIONS } from "@/i18n/translations";
import { MeasurementForm } from "@/components/MeasurementForm";

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = PRODUCTS.find((p) => p.slug === slug) || PRODUCTS[0];

  const { locale, currency, addToCart, savedMeasurements } = useAtelierStore();
  const t = TRANSLATIONS[locale];

  const [imgIndex, setImgIndex] = useState(0);
  const [fulfillment, setFulfillment] = useState<FulfillmentKey>("made-to-order");
  const [fabricId, setFabricId] = useState(product.fabrics[0].id);
  const [size, setSize] = useState(product.readySizes[0] || "M");
  const [sendLater, setSendLater] = useState(false);
  const [customMeas, setCustomMeas] = useState<Record<string, string>>(savedMeasurements || {});
  const [addedFlash, setAddedFlash] = useState(false);

  const selectedFabric =
    product.fabrics.find((f) => f.id === fabricId) || product.fabrics[0];

  const unitNgn = product.priceNgn + (selectedFabric?.extraNgn || 0);
  const unitUsd = product.priceUsd + (selectedFabric?.extraUsd || 0);

  function handleAddToCart() {
    addToCart({
      productId: product.id,
      slug: product.slug,
      nameEn: product.nameEn,
      nameFr: product.nameFr,
      image: product.images[0],
      fulfillment,
      fabricId: selectedFabric.id,
      fabricNameEn: selectedFabric.nameEn,
      fabricNameFr: selectedFabric.nameFr,
      sizeLabel: fulfillment === "custom" ? "Custom Measurements" : size,
      measurements: fulfillment === "custom" && !sendLater ? customMeas : undefined,
      measurementsLater: fulfillment === "custom" ? sendLater : false,
      unitNgn,
      unitUsd,
      etaEn: fulfillment === "ready-to-wear" ? product.rtwDays : product.mtoDays,
      etaFr: fulfillment === "ready-to-wear" ? product.rtwDays : product.mtoDays,
      quantity: 1,
    });
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 2000);
  }

  function orderViaWhatsapp() {
    const name = locale === "fr" ? product.nameFr : product.nameEn;
    const fab = locale === "fr" ? selectedFabric.nameFr : selectedFabric.nameEn;
    const msg =
      locale === "fr"
        ? `Bonjour Atelier Fashion, je souhaite commander : ${name} (${fulfillment}, Tissu: ${fab}, Taille: ${size}) — ${formatMoney(unitNgn, unitUsd, currency)}`
        : `Hello Atelier Fashion, I want to order: ${name} (${fulfillment}, Fabric: ${fab}, Size: ${size}) — ${formatMoney(unitNgn, unitUsd, currency)}`;
    window.open(
      `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`,
      "_blank"
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="grid gap-10 lg:grid-cols-2">
        {/* Images */}
        <div>
          <div className="aspect-[3/4] overflow-hidden rounded-xl bg-atelier-sand">
            <img
              src={product.images[imgIndex] || product.images[0]}
              alt={locale === "fr" ? product.nameFr : product.nameEn}
              className="h-full w-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {product.images.map((src, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setImgIndex(idx)}
                  className={`h-20 w-16 overflow-hidden rounded border-2 ${
                    imgIndex === idx ? "border-atelier-gold" : "border-transparent"
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-atelier-goldDark">
            {t.sections[product.section]} •{" "}
            {locale === "fr" ? product.occasionFr : product.occasionEn}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold">
            {locale === "fr" ? product.nameFr : product.nameEn}
          </h1>
          <p className="mt-3 text-2xl font-bold text-atelier-black">
            {formatMoney(unitNgn, unitUsd, currency)}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-atelier-charcoal/85">
            {locale === "fr" ? product.descriptionFr : product.descriptionEn}
          </p>

          {/* 1. Fulfillment Toggle */}
          <div className="mt-6">
            <p className="text-sm font-bold">{t.product.fulfillment}</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {product.isMadeToOrder && (
                <button
                  type="button"
                  onClick={() => setFulfillment("made-to-order")}
                  className={`rounded-md border p-3 text-left text-xs font-bold ${
                    fulfillment === "made-to-order"
                      ? "border-atelier-black bg-atelier-black text-atelier-gold"
                      : "border-atelier-sand bg-white"
                  }`}
                >
                  {t.product.mtoOption}
                </button>
              )}
              {product.isReadyToWear && (
                <button
                  type="button"
                  onClick={() => setFulfillment("ready-to-wear")}
                  className={`rounded-md border p-3 text-left text-xs font-bold ${
                    fulfillment === "ready-to-wear"
                      ? "border-emerald-800 bg-emerald-800 text-white"
                      : "border-atelier-sand bg-white"
                  }`}
                >
                  {t.product.rtwOption}
                </button>
              )}
              <button
                type="button"
                onClick={() => setFulfillment("custom")}
                className={`rounded-md border p-3 text-left text-xs font-bold ${
                  fulfillment === "custom"
                    ? "border-atelier-gold bg-atelier-gold text-atelier-black"
                    : "border-atelier-sand bg-white"
                }`}
              >
                {t.product.customOption}
              </button>
            </div>
          </div>

          {/* 2. Fabric Options */}
          <div className="mt-6">
            <p className="text-sm font-bold">{t.product.fabric}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.fabrics.map((fab) => (
                <button
                  key={fab.id}
                  type="button"
                  onClick={() => setFabricId(fab.id)}
                  className={`flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold ${
                    fabricId === fab.id
                      ? "border-atelier-black bg-atelier-sand font-bold"
                      : "border-atelier-sand bg-white"
                  }`}
                >
                  <span
                    className="h-4 w-4 rounded-full border border-black/20"
                    style={{ backgroundColor: fab.hex }}
                  />
                  <span>{locale === "fr" ? fab.nameFr : fab.nameEn}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 3. Size or Custom Measurements */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold">{t.product.size}</p>
              <Link
                href="/size-guide"
                className="flex items-center gap-1 text-xs font-bold text-atelier-goldDark underline"
              >
                <Ruler size={14} /> {t.product.sizeHelp}
              </Link>
            </div>

            {fulfillment !== "custom" ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {["S", "M", "L", "XL", "XXL"].map((sz) => {
                  const rtwDisabled =
                    fulfillment === "ready-to-wear" && !product.readySizes.includes(sz);
                  return (
                    <button
                      key={sz}
                      type="button"
                      disabled={rtwDisabled}
                      onClick={() => setSize(sz)}
                      className={`min-w-[48px] rounded-md border px-4 py-2.5 text-sm font-bold ${
                        size === sz
                          ? "border-atelier-black bg-atelier-black text-atelier-cream"
                          : "border-atelier-sand bg-white"
                      } disabled:opacity-30`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <label className="flex cursor-pointer items-center gap-2 rounded-md border border-atelier-gold bg-atelier-gold/10 p-3 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={sendLater}
                    onChange={(e) => setSendLater(e.target.checked)}
                  />
                  <span>{t.product.sendMeasurementsLater}</span>
                </label>

                {!sendLater && (
                  <MeasurementForm
                    initialValues={customMeas}
                    onSave={(v) => setCustomMeas(v)}
                    contextLabel={product.nameEn}
                  />
                )}
              </div>
            )}
          </div>

          {/* MTO Clear Lead Time Banner */}
          {fulfillment !== "ready-to-wear" && (
            <div className="mt-5 rounded-md border border-atelier-gold bg-atelier-gold/15 p-3 text-xs font-semibold text-atelier-black">
              {t.product.mtoNotice}
            </div>
          )}

          {/* Big Action Buttons */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={handleAddToCart} className="btn-gold flex-1 text-base">
              {addedFlash ? t.product.added : t.product.addToCart}
            </button>
            <button
              type="button"
              onClick={orderViaWhatsapp}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-emerald-700 px-6 py-3.5 text-base font-semibold text-white hover:bg-emerald-800"
            >
              <MessageCircle size={20} /> {t.product.orderWhatsapp}
            </button>
          </div>

          <p className="mt-3 text-xs text-atelier-charcoal/70">{t.product.deliveryFromUyo}</p>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-16 border-t border-atelier-sand pt-10">
        <h2 className="font-serif text-2xl font-bold">{t.product.reviews}</h2>
        {product.reviews.length === 0 ? (
          <p className="mt-3 text-sm text-atelier-charcoal/70">{t.product.noReviews}</p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {product.reviews.map((r) => (
              <div key={r.id} className="rounded-lg border border-atelier-sand bg-white p-4">
                <p className="text-atelier-gold">{"★".repeat(r.rating)}</p>
                <p className="mt-2 text-sm">
                  {locale === "fr" ? r.commentFr : r.commentEn}
                </p>
                <p className="mt-2 text-xs font-bold text-atelier-charcoal/70">
                  {r.author} — {r.city}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}