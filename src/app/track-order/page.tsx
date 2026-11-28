"use client";

import { useState } from "react";
import { useAtelierStore } from "@/store/useAtelierStore";

export default function TrackOrderPage() {
  const { locale } = useAtelierStore();
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<{
    orderNumber: string;
    status: string;
    totalDisplay: string;
    paymentMethod: string;
    itemsSummary: string[];
  } | null>(null);
  const [notFound, setNotFound] = useState(false);

  async function lookup(e: React.FormEvent) {
    e.preventDefault();
    setNotFound(false);
    setResult(null);

    let savedToken = "";
    try {
      const last = JSON.parse(localStorage.getItem("atelier_last_order") || "{}");
      if (last.orderNumber === orderNumber.trim().toUpperCase()) {
        savedToken = last.orderToken || "";
      }
    } catch {}

    const res = await fetch("/api/forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "track-order",
        orderNumber,
        phone,
        orderToken: savedToken,
      }),
    });

    if (!res.ok) {
      setNotFound(true);
      return;
    }
    const data = await res.json();
    if (data.found) setResult(data.order);
    else setNotFound(true);
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="font-serif text-3xl font-bold">
        {locale === "fr" ? "Suivre ma commande" : "Track My Order"}
      </h1>
      <form onSubmit={lookup} className="mt-6 space-y-4 rounded-xl border border-atelier-sand bg-white p-6">
        <div>
          <label className="text-xs font-bold">
            {locale === "fr" ? "Numéro de commande" : "Order Number"}
          </label>
          <input
            required
            placeholder="ATL-2026-1234"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            className="mt-1 w-full rounded border border-atelier-sand px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-bold">
            {locale === "fr" ? "Téléphone / WhatsApp" : "Phone / WhatsApp"}
          </label>
          <input
            required
            placeholder="+234..."
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 w-full rounded border border-atelier-sand px-3 py-2.5 text-sm"
          />
        </div>
        <button type="submit" className="btn-gold w-full">
          {locale === "fr" ? "Rechercher" : "Track Order"}
        </button>
      </form>

      {notFound && (
        <p className="mt-4 text-sm font-semibold text-red-600">
          {locale === "fr"
            ? "Commande introuvable. Contactez-nous sur WhatsApp avec votre numéro de commande."
            : "Order not found. Please contact our Uyo studio on WhatsApp with your order number."}
        </p>
      )}

      {result && (
        <div className="mt-6 rounded-xl border-2 border-atelier-gold bg-white p-6">
          <p className="text-xs font-bold uppercase text-atelier-goldDark">{result.orderNumber}</p>
          <p className="mt-1 text-lg font-bold">{result.status}</p>
          <p className="mt-1 text-sm">
            {result.paymentMethod} • {result.totalDisplay}
          </p>
          <ul className="mt-3 list-disc pl-5 text-xs">
            {result.itemsSummary?.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}