"use client";

import Link from "next/link";
import type { SectionKey } from "@/data/catalog";
import { useProducts } from "@/hooks/useProducts";
import { useAtelierStore } from "@/store/useAtelierStore";
import { TRANSLATIONS } from "@/i18n/translations";
import { ProductCard } from "@/components/ProductCard";

const SECTION_CARDS: Array<{ key: SectionKey; image: string }> = [
  { key: "nigerian", image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=700&q=80" },
  { key: "african", image: "https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&w=700&q=80" },
  { key: "western", image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=700&q=80" },
  { key: "party", image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=700&q=80" },
  { key: "modest", image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=700&q=80" },
];

export default function HomePage() {
  const { locale } = useAtelierStore();
  const products = useProducts();
  const t = TRANSLATIONS[locale];

  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-atelier-black text-atelier-cream">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=80')",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:py-28">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-atelier-gold">
            {t.hero.eyebrow}
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl font-bold leading-tight sm:text-6xl">
            {t.hero.title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-atelier-sand sm:text-lg">
            {t.hero.subtitle}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/shop" className="btn-gold">
              {t.hero.ctaShop}
            </Link>
            <Link
              href="/custom-order"
              className="inline-flex items-center justify-center rounded-md border-2 border-atelier-cream px-6 py-3.5 text-base font-semibold text-atelier-cream transition hover:bg-atelier-cream hover:text-atelier-black"
            >
              {t.hero.ctaCustom}
            </Link>
          </div>
        </div>
      </section>

      {/* Shop by Section */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold sm:text-3xl">{t.home.shopBySection}</h2>
          <Link href="/shop" className="text-sm font-bold text-atelier-goldDark underline">
            {t.home.viewAll}
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {SECTION_CARDS.map((sec) => (
            <Link
              key={sec.key}
              href={`/shop?section=${sec.key}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-lg bg-atelier-black"
            >
              <img
                src={sec.image}
                alt={t.sections[sec.key]}
                className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <span className="font-serif text-lg font-bold text-atelier-cream">
                  {t.sections[sec.key]}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 80/20 Model Clarity */}
      <section className="bg-atelier-sand/60 px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center font-serif text-2xl font-bold sm:text-3xl">
            {t.home.modelTitle}
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border-2 border-atelier-gold bg-white p-6">
              <span className="rounded bg-atelier-black px-3 py-1 text-xs font-bold text-atelier-gold">
                80% PRIMARY
              </span>
              <h3 className="mt-3 font-serif text-xl font-bold">{t.home.mtoTitle}</h3>
              <p className="mt-2 text-sm leading-relaxed text-atelier-charcoal/80">{t.home.mtoDesc}</p>
            </div>
            <div className="rounded-xl border border-atelier-sand bg-white p-6">
              <span className="rounded bg-emerald-800 px-3 py-1 text-xs font-bold text-white">
                20% EXPRESS
              </span>
              <h3 className="mt-3 font-serif text-xl font-bold">{t.home.rtwTitle}</h3>
              <p className="mt-2 text-sm leading-relaxed text-atelier-charcoal/80">{t.home.rtwDesc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold sm:text-3xl">{t.home.newArrivals}</h2>
          <Link href="/shop" className="text-sm font-bold text-atelier-goldDark underline">
            {t.home.viewAll}
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="mx-auto max-w-7xl px-4 pb-14">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold sm:text-3xl">{t.home.bestSellers}</h2>
          <Link href="/shop" className="text-sm font-bold text-atelier-goldDark underline">
            {t.home.viewAll}
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-atelier-black px-4 py-14 text-atelier-cream">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center font-serif text-2xl font-bold text-atelier-gold sm:text-3xl">
            {t.home.testimonials}
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              {
                name: "Iniobong E. — Uyo",
                textEn: "My Ankara mermaid gown fit like a dream. Tailored in 8 days!",
                textFr: "Ma robe sirène Ankara allait parfaitement. Confectionnée en 8 jours !",
              },
              {
                name: "Chidi O. — Lagos",
                textEn: "Sharpest Senator set I own. Easy Paystack checkout and fast delivery.",
                textFr: "Le plus bel ensemble Senator de ma garde-robe. Paiement fluide et livraison rapide.",
              },
              {
                name: "Amina B. — Paris",
                textEn: "Ordered two silk abayas in French with DHL shipping from Uyo. Flawless!",
                textFr: "Deux abayas en soie commandées en français avec livraison DHL depuis Uyo. Parfait !",
              },
            ].map((item, idx) => (
              <div key={idx} className="rounded-lg border border-atelier-gold/30 bg-atelier-charcoal p-6">
                <p className="text-atelier-gold">★★★★★</p>
                <p className="mt-3 text-sm leading-relaxed text-atelier-sand">
                  “{locale === "fr" ? item.textFr : item.textEn}”
                </p>
                <p className="mt-4 text-xs font-bold uppercase tracking-wider text-atelier-gold">
                  {item.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}