"use client";

import Link from "next/link";
import { PRODUCTS } from "@/data/catalog";
import { useAtelierStore } from "@/store/useAtelierStore";

export default function LookbookPage() {
  const { locale } = useAtelierStore();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-serif text-3xl font-bold">Lookbook — Uyo to the World</h1>
      <p className="mt-2 text-sm text-atelier-charcoal/80">
        {locale === "fr"
          ? "Découvrez nos silhouettes phares en boutique et sur Instagram."
          : "Styled editorial looks from our Uyo atelier."}
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {PRODUCTS.map((p) => (
          <Link
            key={p.id}
            href={`/product/${p.slug}`}
            className="group relative aspect-[3/4] overflow-hidden rounded-xl bg-atelier-black"
          >
            <img
              src={p.images[0]}
              alt={locale === "fr" ? p.nameFr : p.nameEn}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-atelier-cream">
              <p className="font-serif text-lg font-bold">
                {locale === "fr" ? p.nameFr : p.nameEn}
              </p>
              <p className="text-xs text-atelier-gold">
                {locale === "fr" ? "Voir la pièce →" : "Shop This Look →"}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Instagram Feed Placeholder */}
      <div className="mt-12 rounded-xl border border-dashed border-atelier-gold bg-white p-8 text-center">
        <p className="font-serif text-xl font-bold">@atelierfashion</p>
        <p className="mt-2 text-sm text-atelier-charcoal/70">
          {locale === "fr"
            ? "Emplacement flux Instagram — connectez votre widget Instagram ici."
            : "Instagram Feed Embed Placeholder — drop your Elfsight/Behold widget code here."}
        </p>
      </div>
    </div>
  );
}