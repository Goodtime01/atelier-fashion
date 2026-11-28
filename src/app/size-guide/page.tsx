"use client";

import { useState } from "react";
import { useAtelierStore } from "@/store/useAtelierStore";
import { MeasurementForm } from "@/components/MeasurementForm";

export default function SizeGuidePage() {
  const { locale } = useAtelierStore();
  const [unit, setUnit] = useState<"in" | "cm">("in");

  const femaleRows = [
    { size: "S (UK 8 / FR 36)", bust: ["33–34", "84–86"], waist: ["26–27", "66–69"], hips: ["36–37", "91–94"] },
    { size: "M (UK 10–12 / FR 38–40)", bust: ["35–37", "89–94"], waist: ["28–30", "71–76"], hips: ["38–40", "97–102"] },
    { size: "L (UK 14 / FR 42)", bust: ["38–40", "97–102"], waist: ["31–33", "79–84"], hips: ["41–43", "104–109"] },
    { size: "XL (UK 16–18 / FR 44–46)", bust: ["41–44", "104–112"], waist: ["34–37", "86–94"], hips: ["44–47", "112–119"] },
    { size: "XXL (UK 20 / FR 48)", bust: ["45–48", "114–122"], waist: ["38–41", "97–104"], hips: ["48–51", "122–130"] },
  ];

  const maleRows = [
    { size: "S", chest: ["36–38", "91–97"], waist: ["29–31", "74–79"], neck: ["15", "38"] },
    { size: "M", chest: ["39–41", "99–104"], waist: ["32–34", "81–86"], neck: ["15.5", "39.5"] },
    { size: "L", chest: ["42–44", "107–112"], waist: ["35–37", "89–94"], neck: ["16.5", "42"] },
    { size: "XL", chest: ["45–47", "114–119"], waist: ["38–40", "97–102"], neck: ["17.5", "44.5"] },
    { size: "XXL", chest: ["48–50", "122–127"], waist: ["41–44", "104–112"], neck: ["18.5", "47"] },
  ];

  const idx = unit === "in" ? 0 : 1;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-bold">
          {locale === "fr" ? "Guide des Tailles & Mensurations" : "Size Guide & How to Measure"}
        </h1>
        <div className="flex overflow-hidden rounded border border-atelier-black text-xs font-bold">
          <button
            type="button"
            onClick={() => setUnit("in")}
            className={`px-4 py-2 ${unit === "in" ? "bg-atelier-black text-atelier-cream" : "bg-white"}`}
          >
            Inches
          </button>
          <button
            type="button"
            onClick={() => setUnit("cm")}
            className={`px-4 py-2 ${unit === "cm" ? "bg-atelier-black text-atelier-cream" : "bg-white"}`}
          >
            CM
          </button>
        </div>
      </div>

      {/* Female Chart */}
      <div className="overflow-x-auto rounded-xl border border-atelier-sand bg-white p-5">
        <h2 className="mb-3 font-serif text-xl font-bold">
          {locale === "fr" ? "Femme (70 % de la collection)" : "Women Size Chart"} ({unit})
        </h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-atelier-sand">
              <th className="py-2">{locale === "fr" ? "Taille" : "Size"}</th>
              <th>{locale === "fr" ? "Tour de poitrine" : "Bust"}</th>
              <th>{locale === "fr" ? "Tour de taille" : "Waist"}</th>
              <th>{locale === "fr" ? "Tour de hanches" : "Hips"}</th>
            </tr>
          </thead>
          <tbody>
            {femaleRows.map((r) => (
              <tr key={r.size} className="border-b border-atelier-sand/50">
                <td className="py-2.5 font-bold">{r.size}</td>
                <td>{r.bust[idx]}</td>
                <td>{r.waist[idx]}</td>
                <td>{r.hips[idx]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Male Chart */}
      <div className="overflow-x-auto rounded-xl border border-atelier-sand bg-white p-5">
        <h2 className="mb-3 font-serif text-xl font-bold">
          {locale === "fr" ? "Homme (Senator, Agbada & Costumes)" : "Men Size Chart"} ({unit})
        </h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-atelier-sand">
              <th className="py-2">{locale === "fr" ? "Taille" : "Size"}</th>
              <th>{locale === "fr" ? "Tour de poitrine" : "Chest"}</th>
              <th>{locale === "fr" ? "Tour de taille" : "Waist"}</th>
              <th>{locale === "fr" ? "Tour de cou" : "Neck"}</th>
            </tr>
          </thead>
          <tbody>
            {maleRows.map((r) => (
              <tr key={r.size} className="border-b border-atelier-sand/50">
                <td className="py-2.5 font-bold">{r.size}</td>
                <td>{r.chest[idx]}</td>
                <td>{r.waist[idx]}</td>
                <td>{r.neck[idx]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <MeasurementForm />
    </div>
  );
}