"use client";

import { MessageCircle } from "lucide-react";
import { STORE_CONFIG } from "@/data/catalog";
import { useAtelierStore } from "@/store/useAtelierStore";

export function WhatsAppFloat() {
  const { locale } = useAtelierStore();
  const msg =
    locale === "fr"
      ? "Bonjour Atelier Fashion, j'ai besoin d'aide pour une commande."
      : "Hello Atelier Fashion, I need help with an outfit or sizing.";

  return (
    <a
      href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`}
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp Concierge"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3.5 text-sm font-bold text-white shadow-xl transition hover:scale-105 hover:bg-emerald-700"
    >
      <MessageCircle size={22} />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}