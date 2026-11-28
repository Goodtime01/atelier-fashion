"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useAtelierStore } from "@/store/useAtelierStore";
import { TRANSLATIONS } from "@/i18n/translations";

export function NewsletterPopup() {
  const { locale } = useAtelierStore();
  const t = TRANSLATIONS[locale];
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("atelier_popup_seen")) return;
    const timer = setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem("atelier_popup_seen", "1");
    }, 9000);
    return () => clearTimeout(timer);
  }, []);

  if (!open) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "newsletter", email, locale }),
    }).catch(() => {});
    setDone(true);
    setTimeout(() => setOpen(false), 2000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="relative w-full max-w-md rounded-xl border-2 border-atelier-gold bg-atelier-cream p-7 text-center shadow-2xl">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="absolute right-3 top-3 rounded p-1.5 hover:bg-atelier-sand"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        <p className="text-xs font-bold tracking-widest text-atelier-goldDark">ATELIER FASHION</p>
        <h3 className="mt-2 font-serif text-2xl font-bold text-atelier-black">
          {t.newsletter.title}
        </h3>

        {done ? (
          <p className="mt-5 font-semibold text-emerald-700">{t.newsletter.done}</p>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.newsletter.placeholder}
              className="w-full rounded-md border border-atelier-sand bg-white px-4 py-3 text-base outline-none focus:border-atelier-gold"
            />
            <button type="submit" className="btn-gold w-full">
              {t.newsletter.button}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}