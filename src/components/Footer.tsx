"use client";

import { useState } from "react";
import Link from "next/link";
import { STORE_CONFIG } from "@/data/catalog";
import { useAtelierStore } from "@/store/useAtelierStore";
import { TRANSLATIONS } from "@/i18n/translations";

export function Footer() {
  const { locale } = useAtelierStore();
  const t = TRANSLATIONS[locale];
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    await fetch("/api/forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "newsletter", email, locale }),
    }).catch(() => {});
    setEmail("");
    setStatus("done");
  }

  return (
    <footer className="mt-16 bg-atelier-black text-atelier-cream">
      <div className="border-b border-atelier-charcoal bg-atelier-charcoal/60 px-4 py-10">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">
          <div>
            <h3 className="font-serif text-xl font-bold text-atelier-gold">ATELIER LIST</h3>
            <p className="mt-1 text-sm text-atelier-sand">{t.newsletter.title}</p>
          </div>

          {status === "done" ? (
            <p className="rounded-md bg-atelier-gold/20 px-4 py-2.5 text-sm font-semibold text-atelier-gold">
              {t.newsletter.done}
            </p>
          ) : (
            <form onSubmit={subscribe} className="flex w-full max-w-md gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.newsletter.placeholder}
                className="w-full rounded-md bg-white px-4 py-3 text-sm text-atelier-black outline-none"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="shrink-0 rounded-md bg-atelier-gold px-5 py-3 text-sm font-bold text-atelier-black hover:bg-atelier-goldDark"
              >
                {t.newsletter.button}
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h4 className="font-serif text-lg font-bold text-atelier-gold">ATELIER FASHION</h4>
          <p className="mt-3 text-sm leading-relaxed text-atelier-sand/80">
            {locale === "fr"
              ? "Maison de couture à Uyo, Nigeria. Confection sur commande (80 %) & Prêt-à-porter (20 %)."
              : "Bespoke & ready-to-wear studio in Uyo, Nigeria. From Uyo to Lagos, Nationwide & Worldwide."}
          </p>
          <div className="mt-3 space-y-1 text-xs text-atelier-sand">
            <p>Tel / WhatsApp: {STORE_CONFIG.phones.join(" | ")}</p>
            <p>
              Email:{" "}
              <a href={`mailto:${STORE_CONFIG.email}`} className="underline hover:text-atelier-gold">
                {STORE_CONFIG.email}
              </a>
            </p>
            <p>
              Instagram:{" "}
              <a
                href={STORE_CONFIG.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="text-atelier-gold underline"
              >
                {STORE_CONFIG.instagramHandle}
              </a>
            </p>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-atelier-gold">{t.nav.shop}</h4>
          <ul className="mt-3 space-y-2 text-sm text-atelier-sand/90">
            <li><Link href="/shop?section=nigerian" className="hover:text-atelier-gold">{t.sections.nigerian}</Link></li>
            <li><Link href="/shop?section=african" className="hover:text-atelier-gold">{t.sections.african}</Link></li>
            <li><Link href="/shop?section=western" className="hover:text-atelier-gold">{t.sections.western}</Link></li>
            <li><Link href="/shop?section=party" className="hover:text-atelier-gold">{t.sections.party}</Link></li>
            <li><Link href="/shop?section=modest" className="hover:text-atelier-gold">{t.sections.modest}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-atelier-gold">
            {locale === "fr" ? "Liens Utiles" : "Client Care"}
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-atelier-sand/90">
            <li><Link href="/custom-order" className="hover:text-atelier-gold">{t.nav.customOrder}</Link></li>
            <li><Link href="/size-guide" className="hover:text-atelier-gold">{t.nav.sizeGuide}</Link></li>
            <li><Link href="/track-order" className="hover:text-atelier-gold">{t.nav.trackOrder}</Link></li>
            <li><Link href="/about" className="hover:text-atelier-gold">{t.nav.about}</Link></li>
            <li><Link href="/policies" className="hover:text-atelier-gold">{locale === "fr" ? "Retours & Confidentialité" : "Returns & Privacy Policy"}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-atelier-gold">
            {locale === "fr" ? "Livraison & Paiements" : "Delivery & Payments"}
          </h4>
          <p className="mt-3 text-sm text-atelier-sand/90">
            {locale === "fr"
              ? "Expédition depuis Uyo vers Uyo, Lagos, tout le Nigeria & l'international (DHL)."
              : "Dispatched from Uyo to Uyo, Lagos, All Nigeria & Worldwide (DHL Express)."}
          </p>
        


<div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <Link href="/checkout" className="rounded border border-atelier-gold/40 px-2.5 py-1 hover:bg-atelier-gold hover:text-atelier-black">
              Paystack
            </Link>
            <Link href="/checkout" className="rounded border border-atelier-gold/40 px-2.5 py-1 hover:bg-atelier-gold hover:text-atelier-black">
              {locale === "fr" ? "Virement" : "Bank Transfer"}
            </Link>
            <Link href="/checkout" className="rounded border border-atelier-gold/40 px-2.5 py-1 hover:bg-atelier-gold hover:text-atelier-black">
              {locale === "fr" ? "Paiement livraison (Uyo/Lagos)" : "Pay on Delivery (Uyo/Lagos)"}
            </Link>
          </div>





        </div>
      </div>

      <div className="border-t border-atelier-charcoal px-4 py-5 text-center text-xs text-atelier-sand/70">
        © {new Date().getFullYear()} Atelier Fashion — Uyo, Nigeria. All rights reserved.
      </div>
    </footer>
  );
}