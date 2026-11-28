"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useAtelierStore } from "@/store/useAtelierStore";
import { TRANSLATIONS } from "@/i18n/translations";

export function Navbar() {
  const router = useRouter();
  const {
    locale,
    currency,
    cart,
    wishlist,
    hasHydrated,
    setLocale,
    setCurrency,
    openCart,
  } = useAtelierStore();

  const t = TRANSLATIONS[locale];
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");

  const totalItems = hasHydrated
    ? cart.reduce((acc, item) => acc + item.quantity, 0)
    : 0;
  const wishlistCount = hasHydrated ? wishlist.length : 0;

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setMobileOpen(false);
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-atelier-sand bg-atelier-cream/95 backdrop-blur">
      {/* Top Bar: Delivery Info + Independent Language & Currency Toggles */}
      <div className="bg-atelier-black px-4 py-2 text-xs text-atelier-cream">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <p className="font-medium tracking-wide text-atelier-gold">{t.topBar}</p>

          <div className="flex items-center gap-3">
            {/* One-Click Bilingual Toggle */}
            <div className="flex overflow-hidden rounded border border-atelier-gold/50">
              <button
                type="button"
                onClick={() => setLocale("en")}
                className={`px-2.5 py-1 font-bold transition ${
                  locale === "en"
                    ? "bg-atelier-gold text-atelier-black"
                    : "text-atelier-cream hover:bg-atelier-charcoal"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLocale("fr")}
                className={`px-2.5 py-1 font-bold transition ${
                  locale === "fr"
                    ? "bg-atelier-gold text-atelier-black"
                    : "text-atelier-cream hover:bg-atelier-charcoal"
                }`}
              >
                FR
              </button>
            </div>

            {/* Separate Currency Toggle (Never auto-tied to language) */}
            <div className="flex overflow-hidden rounded border border-atelier-gold/50">
              <button
                type="button"
                onClick={() => setCurrency("NGN")}
                className={`px-2.5 py-1 font-bold transition ${
                  currency === "NGN"
                    ? "bg-atelier-cream text-atelier-black"
                    : "text-atelier-cream hover:bg-atelier-charcoal"
                }`}
              >
                ₦ NGN
              </button>
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`px-2.5 py-1 font-bold transition ${
                  currency === "USD"
                    ? "bg-atelier-cream text-atelier-black"
                    : "text-atelier-cream hover:bg-atelier-charcoal"
                }`}
              >
                $ USD
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
            className="rounded-md p-2 text-atelier-black hover:bg-atelier-sand lg:hidden"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="Atelier Fashion"
              className="h-10 w-auto object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
            <span className="font-serif text-xl font-bold tracking-wider text-atelier-black">
              ATELIER <span className="text-atelier-goldDark">FASHION</span>
            </span>
          </Link>
        </div>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-6 text-sm font-semibold lg:flex">
          <Link href="/shop" className="hover:text-atelier-goldDark">{t.nav.shop}</Link>
          <Link href="/custom-order" className="hover:text-atelier-goldDark">{t.nav.customOrder}</Link>
          <Link href="/size-guide" className="hover:text-atelier-goldDark">{t.nav.sizeGuide}</Link>
          <Link href="/lookbook" className="hover:text-atelier-goldDark">{t.nav.lookbook}</Link>
          <Link href="/about" className="hover:text-atelier-goldDark">{t.nav.about}</Link>
          <Link href="/track-order" className="hover:text-atelier-goldDark">{t.nav.trackOrder}</Link>
        </nav>

        {/* Search + Icons */}
        <div className="flex items-center gap-2">
          <form onSubmit={handleSearch} className="hidden items-center rounded-md border border-atelier-sand bg-white px-3 py-1.5 md:flex">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-40 bg-transparent text-sm outline-none"
            />
            <button type="submit" aria-label="Search">
              <Search size={18} className="text-atelier-charcoal" />
            </button>
          </form>

          <Link
            href="/wishlist"
            className="relative rounded-md p-2.5 hover:bg-atelier-sand"
            aria-label={t.nav.wishlist}
          >
            <Heart size={21} />
            {wishlistCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-atelier-gold text-[10px] font-bold text-atelier-black">
                {wishlistCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="relative flex items-center gap-1.5 rounded-md bg-atelier-black px-3.5 py-2 text-sm font-semibold text-atelier-cream hover:bg-atelier-charcoal"
          >
            <ShoppingBag size={18} />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            <span className="rounded-full bg-atelier-gold px-1.5 py-0.5 text-xs font-bold text-atelier-black">
              {totalItems}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-atelier-sand bg-atelier-cream px-4 py-4 lg:hidden">
          <form onSubmit={handleSearch} className="mb-4 flex items-center rounded-md border border-atelier-sand bg-white px-3 py-2.5">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-full bg-transparent text-base outline-none"
            />
            <button type="submit" aria-label="Search">
              <Search size={20} />
            </button>
          </form>
          <div className="grid grid-cols-2 gap-2 text-base font-semibold">
            <Link onClick={() => setMobileOpen(false)} href="/shop" className="rounded bg-white p-3">{t.nav.shop}</Link>
            <Link onClick={() => setMobileOpen(false)} href="/custom-order" className="rounded bg-white p-3">{t.nav.customOrder}</Link>
            <Link onClick={() => setMobileOpen(false)} href="/size-guide" className="rounded bg-white p-3">{t.nav.sizeGuide}</Link>
            <Link onClick={() => setMobileOpen(false)} href="/lookbook" className="rounded bg-white p-3">{t.nav.lookbook}</Link>
            <Link onClick={() => setMobileOpen(false)} href="/about" className="rounded bg-white p-3">{t.nav.about}</Link>
            <Link onClick={() => setMobileOpen(false)} href="/track-order" className="rounded bg-white p-3">{t.nav.trackOrder}</Link>
          </div>
        </div>
      )}
    </header>
  );
}