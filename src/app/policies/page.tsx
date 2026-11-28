"use client";

import { useAtelierStore } from "@/store/useAtelierStore";

export default function PoliciesPage() {
  const { locale } = useAtelierStore();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-8">
      <h1 className="font-serif text-3xl font-bold">
        {locale === "fr"
          ? "Politique de Retours, Sur-Mesure & Confidentialité"
          : "Returns, Custom Tailoring & Privacy Policy"}
      </h1>

      <section className="rounded-xl border border-atelier-sand bg-white p-6 space-y-3 text-sm leading-relaxed">
        <h2 className="font-serif text-xl font-bold">
          {locale === "fr"
            ? "1. Retours : Prêt-à-porter vs Confection sur commande"
            : "1. Returns: Ready-to-Wear vs Made-to-Order & Custom"}
        </h2>
        <p>
          {locale === "fr"
            ? "Les articles Prêt-à-porter (20 %) peuvent être retournés non portés avec étiquettes sous 7 jours suivant la réception. Les articles en Confection sur commande et Sur-mesure (80 %) sont coupés selon votre tissu et vos mensurations : ils ne sont pas remboursables, mais bénéficient de retouches gratuites à notre atelier d'Uyo sous 14 jours."
            : "Ready-to-Wear (20%) pieces may be returned unworn with original tags within 7 days of delivery. Made-to-Order and Custom Tailoring (80%) pieces are cut and sewn exclusively to your chosen fabric and measurements; therefore, they are non-refundable, but qualify for complimentary atelier alterations within 14 days of delivery."}
        </p>
      </section>

      <section className="rounded-xl border border-atelier-sand bg-white p-6 space-y-3 text-sm leading-relaxed">
        <h2 className="font-serif text-xl font-bold">
          {locale === "fr"
            ? "2. Confidentialité des données (NDPA 2023 & RGPD)"
            : "2. Data Privacy (NDPA 2023 & GDPR)"}
        </h2>
        <p>
          {locale === "fr"
            ? "Vos coordonnées (e-mail, WhatsApp, adresse) et mensurations sont utilisées uniquement pour confectionner, expédier et suivre vos commandes. Vous pouvez demander leur suppression à tout moment par e-mail."
            : "Your email, WhatsApp phone number, shipping address, and body measurements are collected solely to tailor, fulfill, and update you on your orders. We never sell client data. You may request deletion anytime via email."}
        </p>
      </section>
    </div>
  );
}