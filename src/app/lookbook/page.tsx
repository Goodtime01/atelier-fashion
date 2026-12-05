"use client";

import Link from "next/link";
import { STORE_CONFIG } from "@/data/catalog";
import { useProducts } from "@/hooks/useProducts";
import { useAtelierStore } from "@/store/useAtelierStore";

export default function LookbookPage() {
  const { locale } = useAtelierStore();
  const products = useProducts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-serif text-3xl font-bold">Lookbook — Uyo to the World</h1>
      <p className="mt-2 text-sm text-atelier-charcoal/80">
        {locale === "fr"
          ? "Découvrez nos silhouettes phares et suivez-nous sur Instagram."
          : "Styled editorial looks from our Uyo atelier."}
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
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

      <div className="mt-12 rounded-xl border border-atelier-gold bg-white p-8 text-center">
        <p className="font-serif text-2xl font-bold">{STORE_CONFIG.instagramHandle}</p>
        <p className="mt-2 text-sm text-atelier-charcoal/70">
          {locale === "fr"
            ? "Suivez nos coulisses, essayages et nouveautés à Uyo sur Instagram."
            : "See behind-the-scenes fittings, new drops & client slay on Instagram."}
        </p>
        <a
          href={STORE_CONFIG.instagramUrl}
          target="_blank"
          rel="noreferrer"
          className="btn-gold mt-4 inline-flex"
        >
          {locale === "fr" ? "Ouvrir Instagram (@dharasilas)" : "Follow @dharasilas on Instagram"}
        </a>
      </div>
    </div>
  );
}