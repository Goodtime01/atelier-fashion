"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { GenderKey, SectionKey } from "@/data/catalog";
import { useProducts } from "@/hooks/useProducts";
import { useAtelierStore } from "@/store/useAtelierStore";
import { TRANSLATIONS } from "@/i18n/translations";
import { ProductCard } from "@/components/ProductCard";

function ShopContent() {
  const params = useSearchParams();
  const { locale } = useAtelierStore();
  const products = useProducts();
  const t = TRANSLATIONS[locale];

  const [section, setSection] = useState<"all" | SectionKey>("all");
  const [gender, setGender] = useState<"all" | GenderKey>("all");
  const [availability, setAvailability] = useState<"all" | "mto" | "rtw">("all");
  const [search, setSearch] = useState("");
  const [maxPriceNgn, setMaxPriceNgn] = useState<number>(250000);

  useEffect(() => {
    const sec = params.get("section") as SectionKey | null;
    const q = params.get("q");
    if (sec && ["nigerian", "african", "western", "party", "modest"].includes(sec)) {
      setSection(sec);
    }
    if (q) setSearch(q);
  }, [params]);

  const filtered = products.filter((p) => {
    if (section !== "all" && p.section !== section) return false;
    if (gender !== "all" && p.gender !== gender && p.gender !== "unisex") return false;
    if (availability === "mto" && !p.isMadeToOrder) return false;
    if (availability === "rtw" && !p.isReadyToWear) return false;
    if (p.priceNgn > maxPriceNgn) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = `${p.nameEn} ${p.nameFr} ${p.occasionEn} ${p.occasionFr} ${p.descriptionEn} ${p.descriptionFr}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  function resetAll() {
    setSection("all");
    setGender("all");
    setAvailability("all");
    setSearch("");
    setMaxPriceNgn(250000);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-serif text-3xl font-bold">{t.shop.title}</h1>

      <div className="mt-6 grid gap-3 rounded-xl border border-atelier-sand bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.nav.searchPlaceholder}
          className="rounded-md border border-atelier-sand px-3 py-2.5 text-sm outline-none focus:border-atelier-gold"
        />

        <select
          value={section}
          onChange={(e) => setSection(e.target.value as "all" | SectionKey)}
          className="rounded-md border border-atelier-sand px-3 py-2.5 text-sm"
        >
          <option value="all">{t.sections.all}</option>
          <option value="nigerian">{t.sections.nigerian}</option>
          <option value="african">{t.sections.african}</option>
          <option value="western">{t.sections.western}</option>
          <option value="party">{t.sections.party}</option>
          <option value="modest">{t.sections.modest}</option>
        </select>

        <select
          value={gender}
          onChange={(e) => setGender(e.target.value as "all" | GenderKey)}
          className="rounded-md border border-atelier-sand px-3 py-2.5 text-sm"
        >
          <option value="all">{t.shop.genderAll}</option>
          <option value="female">{t.shop.genderFemale}</option>
          <option value="male">{t.shop.genderMale}</option>
          <option value="unisex">{t.shop.genderUnisex}</option>
        </select>

        <select
          value={availability}
          onChange={(e) => setAvailability(e.target.value as "all" | "mto" | "rtw")}
          className="rounded-md border border-atelier-sand px-3 py-2.5 text-sm"
        >
          <option value="all">{t.shop.availAll}</option>
          <option value="mto">{t.shop.availMto}</option>
          <option value="rtw">{t.shop.availRtw}</option>
        </select>

        <select
          value={maxPriceNgn}
          onChange={(e) => setMaxPriceNgn(Number(e.target.value))}
          className="rounded-md border border-atelier-sand px-3 py-2.5 text-sm"
        >
          <option value={250000}>{locale === "fr" ? "Prix : Tous" : "Price: All"}</option>
          <option value={80000}>{locale === "fr" ? "Max ₦80 000" : "Under ₦80,000"}</option>
          <option value={120000}>{locale === "fr" ? "Max ₦120 000" : "Under ₦120,000"}</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-base">{t.shop.noResults}</p>
          <button type="button" onClick={resetAll} className="btn-primary mt-4">
            {t.shop.clearFilters}
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading Atelier Shop...</div>}>
      <ShopContent />
    </Suspense>
  );
}