"use client";

import Link from "next/link";
import { useAtelierStore } from "@/store/useAtelierStore";

export default function AboutPage() {
  const { locale } = useAtelierStore();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-8">
      <p className="text-xs font-bold uppercase tracking-widest text-atelier-goldDark">
        ATELIER FASHION
      </p>
      <h1 className="font-serif text-4xl font-bold">
        {locale === "fr" ? "D'Uyo au Monde Entier" : "From Uyo to the World"}
      </h1>
      <p className="text-base leading-relaxed text-atelier-charcoal/90">
        {locale === "fr"
          ? "Fondée à Uyo, Akwa Ibom, Atelier Fashion réunit le savoir-faire nigérian authentique (Agbada, Ankara, Aso-Oke, Senator), le streetwear contemporain, la mode modeste et les coupes occidentales modernes. Notre modèle est pensé autour de vous : 80 % de confection sur commande pour éviter le gaspillage et offrir un tombé parfait, et 20 % de prêt-à-porter pour vos envies immédiates."
          : "Born in Uyo, Akwa Ibom, Atelier Fashion brings together authentic Nigerian tailoring (Agbada, Ankara, Aso-Oke, Senator), Pan-African prints, modern streetwear, modest elegance, and sharp Western silhouettes. Our studio runs an intentional 80% Made-to-Order and 20% Ready-to-Wear model—eliminating waste while giving every body a bespoke fit."}
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { title: "1. Design & Fabric", fr: "1. Coupe & Tissu", desc: "Carefully sourced Ankara, Aso-Oke, Silk & Nidha.", descFr: "Ankara, Aso-Oke, Soie & Nidha sélectionnés à la main." },
          { title: "2. Uyo Craftsmanship", fr: "2. Savoir-faire à Uyo", desc: "7–14 days master tailoring to your measurements.", descFr: "7–14 jours de confection artisanale selon vos mesures." },
          { title: "3. Global Dispatch", fr: "3. Envoi Mondial", desc: "Fast courier to Uyo, Lagos, Nigeria & DHL Worldwide.", descFr: "Livraison Uyo, Lagos, tout le Nigeria & DHL Monde." },
        ].map((step) => (
          <div key={step.title} className="rounded-lg border border-atelier-sand bg-white p-5">
            <h3 className="font-serif text-lg font-bold">{locale === "fr" ? step.fr : step.title}</h3>
            <p className="mt-2 text-sm text-atelier-charcoal/80">
              {locale === "fr" ? step.descFr : step.desc}
            </p>
          </div>
        ))}
      </div>
      <Link href="/shop" className="btn-gold inline-flex">
        {locale === "fr" ? "Explorer la boutique" : "Explore Collections"}
      </Link>
    </div>
  );
}