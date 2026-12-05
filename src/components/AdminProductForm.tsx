"use client";

import { useState } from "react";
import type { GenderKey, Product, SectionKey } from "@/data/catalog";

interface Props {
  initial?: Product | null;
  password: string;
  onSaved: () => void;
  onCancel: () => void;
}

const ALL_SIZES = ["S", "M", "L", "XL", "XXL"];

export function AdminProductForm({ initial, password, onSaved, onCancel }: Props) {
  const [nameEn, setNameEn] = useState(initial?.nameEn || "");
  const [nameFr, setNameFr] = useState(initial?.nameFr || "");
  const [section, setSection] = useState<SectionKey>(initial?.section || "nigerian");
  const [gender, setGender] = useState<GenderKey>(initial?.gender || "female");
  const [occasionEn, setOccasionEn] = useState(initial?.occasionEn || "Traditional & Party");
  const [occasionFr, setOccasionFr] = useState(initial?.occasionFr || "Traditionnel & Soirée");
  const [descEn, setDescEn] = useState(initial?.descriptionEn || "");
  const [descFr, setDescFr] = useState(initial?.descriptionFr || "");
  const [priceNgn, setPriceNgn] = useState(String(initial?.priceNgn || 85000));
  const [priceUsd, setPriceUsd] = useState(String(initial?.priceUsd || 55));
  const [isMto, setIsMto] = useState(initial?.isMadeToOrder ?? true);
  const [isRtw, setIsRtw] = useState(initial?.isReadyToWear ?? false);
  const [readySizes, setReadySizes] = useState<string[]>(initial?.readySizes || ["S", "M", "L"]);
  const [fabricName, setFabricName] = useState(initial?.fabrics?.[0]?.nameEn || "Signature Ankara");
  const [imageUrl, setImageUrl] = useState(initial?.images?.[0] || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  function toggleSize(sz: string) {
    setReadySizes((prev) =>
      prev.includes(sz) ? prev.filter((s) => s !== sz) : [...prev, sz]
    );
  }

  async function uploadPhoto(file: File | null) {
    if (!file) return;
    setUploading(true);
    setErr("");
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/admin/upload", {
      method: "POST",
      headers: { "x-admin-password": password },
      body: form,
    });
    const data = await res.json();
    setUploading(false);
    if (!res.ok) {
      setErr(data.error || "Upload failed");
      return;
    }
    setImageUrl(data.publicUrl);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr("");

    const cleanSlug =
      initial?.slug ||
      `${nameEn.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;

    const product: Product = {
      id: initial?.id || `prod-${Date.now()}`,
      slug: cleanSlug,
      section,
      gender,
      occasionEn,
      occasionFr,
      nameEn,
      nameFr: nameFr || nameEn,
      descriptionEn: descEn || nameEn,
      descriptionFr: descFr || descEn || nameEn,
      priceNgn: Number(priceNgn) || 0,
      priceUsd: Number(priceUsd) || 0,
      isMadeToOrder: isMto,
      isReadyToWear: isRtw,
      readySizes,
      mtoDays: "7–14 days",
      rtwDays: "2–5 days",
      fabrics: [
        { id: "main-fab", nameEn: fabricName, nameFr: fabricName, hex: "#C6A75E", extraNgn: 0, extraUsd: 0 },
      ],
      images: [imageUrl || "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80"],
      isNewArrival: true,
      isBestSeller: initial?.isBestSeller ?? false,
      reviews: initial?.reviews || [],
    };

    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": password },
      body: JSON.stringify({ product }),
    });
    setSaving(false);
    if (!res.ok) {
      const d = await res.json();
      setErr(d.error || "Could not save");
      return;
    }
    onSaved();
  }

  return (
    <form onSubmit={submit} className="rounded-xl border-2 border-atelier-gold bg-white p-5 space-y-4">
      <h2 className="font-serif text-xl font-bold">{initial ? "Edit Outfit" : "Add New Outfit"}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <input required placeholder="Outfit Name (English) *" value={nameEn} onChange={(e) => setNameEn(e.target.value)} className="rounded border px-3 py-2 text-sm" />
        <input placeholder="Outfit Name (French)" value={nameFr} onChange={(e) => setNameFr(e.target.value)} className="rounded border px-3 py-2 text-sm" />
        <select value={section} onChange={(e) => setSection(e.target.value as SectionKey)} className="rounded border px-3 py-2 text-sm">
          <option value="nigerian">Nigerian Styles</option>
          <option value="african">African Styles</option>
          <option value="western">Western Styles</option>
          <option value="party">Party & Wedding</option>
          <option value="modest">Modest Wear</option>
        </select>
        <select value={gender} onChange={(e) => setGender(e.target.value as GenderKey)} className="rounded border px-3 py-2 text-sm">
          <option value="female">Female</option>
          <option value="male">Male</option>
          <option value="unisex">Unisex</option>
        </select>
        <div>
          <label className="text-xs font-bold">Price in Naira (₦) *</label>
          <input type="number" required value={priceNgn} onChange={(e) => setPriceNgn(e.target.value)} className="mt-1 w-full rounded border px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="text-xs font-bold">Price in USD ($) *</label>
          <input type="number" required value={priceUsd} onChange={(e) => setPriceUsd(e.target.value)} className="mt-1 w-full rounded border px-3 py-2 text-sm" />
        </div>
        <input placeholder="Occasion (EN)" value={occasionEn} onChange={(e) => setOccasionEn(e.target.value)} className="rounded border px-3 py-2 text-sm" />
        <input placeholder="Occasion (FR)" value={occasionFr} onChange={(e) => setOccasionFr(e.target.value)} className="rounded border px-3 py-2 text-sm" />
        <input placeholder="Main Fabric Name" value={fabricName} onChange={(e) => setFabricName(e.target.value)} className="rounded border px-3 py-2 text-sm sm:col-span-2" />
        <textarea rows={2} placeholder="Description (EN)" value={descEn} onChange={(e) => setDescEn(e.target.value)} className="rounded border px-3 py-2 text-sm" />
        <textarea rows={2} placeholder="Description (FR)" value={descFr} onChange={(e) => setDescFr(e.target.value)} className="rounded border px-3 py-2 text-sm" />
      </div>

      <div className="flex flex-wrap gap-4 text-sm font-semibold">
        <label className="flex items-center gap-2"><input type="checkbox" checked={isMto} onChange={(e) => setIsMto(e.target.checked)} /> Made-to-Order (7–14d)</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={isRtw} onChange={(e) => setIsRtw(e.target.checked)} /> Ready-to-Wear (2–5d)</label>
      </div>

      <div>
        <p className="text-xs font-bold">Available Sizes:</p>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {ALL_SIZES.map((sz) => (
            <button key={sz} type="button" onClick={() => toggleSize(sz)} className={`rounded border px-3 py-1.5 text-xs font-bold ${readySizes.includes(sz) ? "bg-atelier-black text-atelier-gold" : "bg-white"}`}>
              {sz}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded bg-atelier-cream p-3 space-y-2">
        <p className="text-xs font-bold">Upload Photo from Phone (or paste link):</p>
        <input type="file" accept="image/*" onChange={(e) => uploadPhoto(e.target.files?.[0] || null)} className="text-xs" />
        {uploading && <p className="text-xs font-bold text-atelier-goldDark">Uploading photo...</p>}
        <input placeholder="Image URL" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="w-full rounded border bg-white px-3 py-2 text-xs" />
      </div>

      {err && <p className="text-sm font-bold text-red-600">{err}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="btn-gold flex-1">{saving ? "Saving..." : "Save Outfit"}</button>
        <button type="button" onClick={onCancel} className="btn-outline">Cancel</button>
      </div>
    </form>
  );
}