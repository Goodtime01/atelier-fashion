"use client";

import Link from "next/link";
import { useProducts } from "@/hooks/useProducts";
import { useAtelierStore } from "@/store/useAtelierStore";
import { ProductCard } from "@/components/ProductCard";

export default function WishlistPage() {
  const { locale, wishlist } = useAtelierStore();
  const products = useProducts();
  const saved = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-serif text-3xl font-bold">
        {locale === "fr" ? "Vos Favoris" : "Saved Pieces"}
      </h1>
      {saved.length === 0 ? (
        <div className="py-16 text-center">
          <p>{locale === "fr" ? "Aucun article enregistré." : "No saved items yet."}</p>
          <Link href="/shop" className="btn-primary mt-4">
            {locale === "fr" ? "Voir la boutique" : "Browse Shop"}
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}