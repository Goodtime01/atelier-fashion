"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import type { Product } from "@/data/catalog";
import { formatMoney, useAtelierStore } from "@/store/useAtelierStore";
import { TRANSLATIONS } from "@/i18n/translations";

export function ProductCard({ product }: { product: Product }) {
  const { locale, currency, wishlist, hasHydrated, toggleWishlist } = useAtelierStore();
  const t = TRANSLATIONS[locale];
  const isSaved = hasHydrated && wishlist.includes(product.id);

  return (
    <div className="group flex flex-col overflow-hidden rounded-lg border border-atelier-sand bg-white transition hover:shadow-lg">
      <div className="relative aspect-[3/4] overflow-hidden bg-atelier-sand">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={product.images[0]}
            alt={locale === "fr" ? product.nameFr : product.nameEn}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1">
          {product.isMadeToOrder && (
            <span className="rounded bg-atelier-black/90 px-2.5 py-1 text-[11px] font-bold text-atelier-gold">
              {t.badges.mto}
            </span>
          )}
          {product.isReadyToWear && (
            <span className="rounded bg-emerald-800/90 px-2.5 py-1 text-[11px] font-bold text-white">
              {t.badges.rtw}
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label="Save item"
          className="absolute right-2.5 top-2.5 rounded-full bg-white/90 p-2 text-atelier-black shadow hover:bg-atelier-gold"
        >
          <Heart size={18} className={isSaved ? "fill-red-600 text-red-600" : ""} />
        </button>
      </div>

      <Link href={`/product/${product.slug}`} className="flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-atelier-goldDark">
            {t.sections[product.section]}
          </p>
          <h3 className="mt-1 font-serif text-base font-bold leading-snug text-atelier-black">
            {locale === "fr" ? product.nameFr : product.nameEn}
          </h3>
        </div>

        <p className="mt-3 text-lg font-bold text-atelier-black">
          {formatMoney(product.priceNgn, product.priceUsd, currency)}
        </p>
      </Link>
    </div>
  );
}