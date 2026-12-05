"use client";

import { useState } from "react";
import { useProducts } from "@/hooks/useProducts";
import { formatMoney, useAtelierStore } from "@/store/useAtelierStore";
import { MeasurementForm } from "@/components/MeasurementForm";

export default function CustomOrderPage() {
  const { locale, currency, addToCart } = useAtelierStore();
  const products = useProducts();

  const [selectedProdId, setSelectedProdId] = useState(products[0].id);
  const [fabricId, setFabricId] = useState(products[0].fabrics[0].id);
  const [payDepositOnly, setPayDepositOnly] = useState(true);
  const [meas, setMeas] = useState<Record<string, string>>({});

  const product = products.find((p) => p.id === selectedProdId) || products[0];
  const fabric = product.fabrics.find((f) => f.id === fabricId) || product.fabrics[0];
  const fullNgn = product.priceNgn + (fabric?.extraNgn || 0);
  const fullUsd = product.priceUsd + (fabric?.extraUsd || 0);
  const dueNgn = payDepositOnly ? Math.round(fullNgn * 0.6) : fullNgn;
  const dueUsd = payDepositOnly ? Math.round(fullUsd * 0.6) : fullUsd;

  function addCustomToBag() {
    addToCart({
      productId: product.id,
      slug: product.slug,
      nameEn: `${product.nameEn} (${payDepositOnly ? "60% Deposit" : "100% Bespoke"})`,
      nameFr: `${product.nameFr} (${payDepositOnly ? "Acompte 60%" : "Sur-Mesure 100%"})`,
      image: product.images[0],
      fulfillment: "custom",
      fabricId: fabric.id,
      fabricNameEn: fabric.nameEn,
      fabricNameFr: fabric.nameFr,
      sizeLabel: "Bespoke Measurements",
      measurements: meas,
      unitNgn: dueNgn,
      unitUsd: dueUsd,
      etaEn: "7–14 days",
      etaFr: "7–14 jours",
      quantity: 1,
    });
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-serif text-3xl font-bold">
        {locale === "fr" ? "Studio Commande Sur-Mesure" : "Custom Tailoring Studio"}
      </h1>
      <p className="mt-2 text-sm text-atelier-charcoal/80">
        {locale === "fr"
          ? "1. Choisissez le modèle → 2. Tissu → 3. Mensurations → 4. Acompte 60 % ou paiement complet."
          : "1. Choose Style → 2. Choose Fabric → 3. Submit Measurements → 4. Pay 60% Deposit or Full."}
      </p>

      <div className="mt-8 space-y-6">
        <div className="rounded-xl border border-atelier-sand bg-white p-5">
          <h2 className="font-serif text-lg font-bold">
            {locale === "fr" ? "1. Choisir le style de base" : "1. Choose Base Style"}
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedProdId(p.id);
                  setFabricId(p.fabrics[0].id);
                }}
                className={`rounded-lg border p-3 text-left text-xs font-bold ${
                  selectedProdId === p.id
                    ? "border-atelier-black bg-atelier-black text-atelier-gold"
                    : "border-atelier-sand bg-atelier-cream/30"
                }`}
              >
                {locale === "fr" ? p.nameFr : p.nameEn}
              </button>
            ))}
          </div>

          <h2 className="mt-6 font-serif text-lg font-bold">
            {locale === "fr" ? "2. Choisir le tissu" : "2. Choose Fabric"}
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {product.fabrics.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFabricId(f.id)}
                className={`flex items-center gap-2 rounded border px-4 py-2 text-xs font-bold ${
                  fabricId === f.id ? "border-atelier-black bg-atelier-sand" : "border-atelier-sand"
                }`}
              >
                <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: f.hex }} />
                {locale === "fr" ? f.nameFr : f.nameEn}
              </button>
            ))}
          </div>
        </div>

        <MeasurementForm
          initialValues={meas}
          onSave={(vals) => setMeas(vals)}
          contextLabel={product.nameEn}
        />

        <div className="rounded-xl border-2 border-atelier-gold bg-white p-6">
          <h2 className="font-serif text-lg font-bold">
            {locale === "fr" ? "4. Option d'acompte" : "4. Deposit Option"}
          </h2>
          <div className="mt-3 flex flex-wrap gap-4 text-sm">
            <label className="flex cursor-pointer items-center gap-2 font-semibold">
              <input
                type="radio"
                checked={payDepositOnly}
                onChange={() => setPayDepositOnly(true)}
              />
              <span>
                {locale === "fr" ? "Acompte 60 % maintenant" : "Pay 60% Deposit Now"} (
                {formatMoney(Math.round(fullNgn * 0.6), Math.round(fullUsd * 0.6), currency)})
              </span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 font-semibold">
              <input
                type="radio"
                checked={!payDepositOnly}
                onChange={() => setPayDepositOnly(false)}
              />
              <span>
                {locale === "fr" ? "Payer 100 %" : "Pay 100% Full"} (
                {formatMoney(fullNgn, fullUsd, currency)})
              </span>
            </label>
          </div>
          <button type="button" onClick={addCustomToBag} className="btn-gold mt-5 w-full sm:w-auto">
            {locale === "fr" ? "Ajouter la commande sur-mesure au panier" : "Add Custom Order to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}