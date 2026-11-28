"use client";

import { useState } from "react";
import { Check, MessageCircle, PhoneCall } from "lucide-react";
import { STORE_CONFIG } from "@/data/catalog";
import { useAtelierStore } from "@/store/useAtelierStore";
import { TRANSLATIONS } from "@/i18n/translations";

interface Props {
  initialValues?: Record<string, string>;
  onSave?: (values: Record<string, string>) => void;
  contextLabel?: string;
}

export function MeasurementForm({ initialValues, onSave, contextLabel }: Props) {
  const { locale, savedMeasurements, saveMeasurements } = useAtelierStore();
  const t = TRANSLATIONS[locale];

  const [unit, setUnit] = useState<"in" | "cm">("in");
  const [values, setValues] = useState<Record<string, string>>(
    initialValues || savedMeasurements || {}
  );
  const [savedNotice, setSavedNotice] = useState(false);

  // Free measurement call booking state
  const [showCallForm, setShowCallForm] = useState(false);
  const [callName, setCallName] = useState("");
  const [callPhone, setCallPhone] = useState("");
  const [callBooked, setCallBooked] = useState(false);

  const fieldKeys = Object.keys(t.measurements.fields) as Array<
    keyof typeof t.measurements.fields
  >;

  function handleSave(e?: React.FormEvent) {
    e?.preventDefault();
    const payload = { ...values, unit };
    saveMeasurements(payload);
    onSave?.(payload);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  }

  function sendViaWhatsApp() {
    const lines = fieldKeys
      .filter((k) => values[k])
      .map((k) => `${t.measurements.fields[k].label}: ${values[k]} ${k === "fit" ? "" : unit}`)
      .join("\n");
    const prefix =
      locale === "fr"
        ? `Bonjour Atelier Fashion, voici mes mensurations (${unit})${contextLabel ? ` pour ${contextLabel}` : ""} :`
        : `Hello Atelier Fashion, here are my measurements (${unit})${contextLabel ? ` for ${contextLabel}` : ""}:`;
    const url = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(`${prefix}\n\n${lines || "(Sending measurements)"}`)}`;
    window.open(url, "_blank");
  }

  async function bookCall(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "measurement-call",
        name: callName,
        phone: callPhone,
        message: `Requested free measurement call (${locale})`,
      }),
    });
    setCallBooked(true);
  }

  return (
    <div className="rounded-xl border border-atelier-sand bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif text-lg font-bold">{t.measurements.title}</h3>
        <div className="flex overflow-hidden rounded-md border border-atelier-black text-xs font-bold">
          <button
            type="button"
            onClick={() => setUnit("in")}
            className={`px-3 py-1.5 ${
              unit === "in" ? "bg-atelier-black text-atelier-cream" : "bg-white text-atelier-black"
            }`}
          >
            {t.measurements.unitIn}
          </button>
          <button
            type="button"
            onClick={() => setUnit("cm")}
            className={`px-3 py-1.5 ${
              unit === "cm" ? "bg-atelier-black text-atelier-cream" : "bg-white text-atelier-black"
            }`}
          >
            {t.measurements.unitCm}
          </button>
        </div>
      </div>

      {/* Inputs */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {fieldKeys.map((key) => {
          const meta = t.measurements.fields[key];
          return (
            <div key={key} className="rounded-md border border-atelier-sand/80 bg-atelier-cream/40 p-3">
              <label className="block text-xs font-bold uppercase tracking-wide">
                {meta.label} {key !== "fit" && <span className="text-atelier-goldDark">({unit})</span>}
              </label>
              <p className="mb-1.5 text-[11px] text-atelier-charcoal/70">{meta.hint}</p>
              {key === "fit" ? (
                <select
                  value={values[key] || "Regular"}
                  onChange={(e) => setValues({ ...values, [key]: e.target.value })}
                  className="w-full rounded border border-atelier-sand bg-white px-3 py-2 text-sm"
                >
                  <option value="Fitted">{locale === "fr" ? "Ajustée" : "Tailored / Fitted"}</option>
                  <option value="Regular">{locale === "fr" ? "Classique" : "Regular"}</option>
                  <option value="Modest Loose">{locale === "fr" ? "Ample / Modeste" : "Modest / Loose"}</option>
                </select>
              ) : (
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder={unit === "in" ? 'e.g. 36"' : "e.g. 91 cm"}
                  value={values[key] || ""}
                  onChange={(e) => setValues({ ...values, [key]: e.target.value })}
                  className="w-full rounded border border-atelier-sand bg-white px-3 py-2 text-sm outline-none focus:border-atelier-gold"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Action Buttons */}
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={handleSave} className="btn-primary flex-1 text-sm">
          {savedNotice ? (
            <span className="flex items-center gap-1.5">
              <Check size={17} /> {locale === "fr" ? "Enregistré !" : "Saved!"}
            </span>
          ) : (
            t.measurements.saveBtn
          )}
        </button>

        <button
          type="button"
          onClick={sendViaWhatsApp}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          <MessageCircle size={18} />
          {t.measurements.sendWhatsappBtn}
        </button>
      </div>

      {/* Free Measurement Call CTA */}
      <div className="mt-4 border-t border-atelier-sand pt-4">
        <button
          type="button"
          onClick={() => setShowCallForm(!showCallForm)}
          className="flex items-center gap-2 text-sm font-bold text-atelier-goldDark underline"
        >
          <PhoneCall size={16} />
          {t.product.bookCall}
        </button>

        {showCallForm && (
          <form onSubmit={bookCall} className="mt-3 flex flex-col gap-2 rounded-md bg-atelier-cream p-3 sm:flex-row">
            {callBooked ? (
              <p className="text-sm font-semibold text-emerald-700">
                {locale === "fr"
                  ? "Demande envoyée ! Notre tailleur vous appellera très vite."
                  : "Booked! Our Uyo tailor will call you on WhatsApp shortly."}
              </p>
            ) : (
              <>
                <input
                  required
                  placeholder={locale === "fr" ? "Votre nom" : "Your Name"}
                  value={callName}
                  onChange={(e) => setCallName(e.target.value)}
                  className="rounded border border-atelier-sand bg-white px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder={locale === "fr" ? "Numéro WhatsApp" : "WhatsApp Number"}
                  value={callPhone}
                  onChange={(e) => setCallPhone(e.target.value)}
                  className="rounded border border-atelier-sand bg-white px-3 py-2 text-sm"
                />
                <button type="submit" className="btn-gold py-2 text-sm">
                  {locale === "fr" ? "Réserver" : "Book Free Call"}
                </button>
              </>
            )}
          </form>
        )}
      </div>
    </div>
  );
}