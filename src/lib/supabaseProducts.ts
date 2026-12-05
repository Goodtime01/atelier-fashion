import { PRODUCTS, type Product } from "@/data/catalog";

interface DbProductRow {
  id: string;
  slug: string;
  section: Product["section"];
  gender: Product["gender"];
  occasion_en: string;
  occasion_fr: string;
  name_en: string;
  name_fr: string;
  description_en: string;
  description_fr: string;
  price_ngn: number;
  price_usd: number;
  is_made_to_order: boolean;
  is_ready_to_wear: boolean;
  ready_sizes: string[];
  mto_days: string;
  rtw_days: string;
  fabrics: Product["fabrics"];
  images: string[];
  is_new_arrival: boolean;
  is_best_seller: boolean;
  reviews: Product["reviews"];
}

export function mapDbToProduct(row: DbProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    section: row.section,
    gender: row.gender,
    occasionEn: row.occasion_en || "",
    occasionFr: row.occasion_fr || "",
    nameEn: row.name_en,
    nameFr: row.name_fr,
    descriptionEn: row.description_en || "",
    descriptionFr: row.description_fr || "",
    priceNgn: Number(row.price_ngn),
    priceUsd: Number(row.price_usd),
    isMadeToOrder: Boolean(row.is_made_to_order),
    isReadyToWear: Boolean(row.is_ready_to_wear),
    readySizes: Array.isArray(row.ready_sizes) ? row.ready_sizes : [],
    mtoDays: row.mto_days || "7–14 days",
    rtwDays: row.rtw_days || "2–5 days",
    fabrics: Array.isArray(row.fabrics) && row.fabrics.length > 0 ? row.fabrics : PRODUCTS[0].fabrics,
    images: Array.isArray(row.images) && row.images.length > 0 ? row.images : [PRODUCTS[0].images[0]],
    isNewArrival: Boolean(row.is_new_arrival),
    isBestSeller: Boolean(row.is_best_seller),
    reviews: Array.isArray(row.reviews) ? row.reviews : [],
  };
}

export function mapProductToDb(p: Product): DbProductRow {
  return {
    id: p.id,
    slug: p.slug,
    section: p.section,
    gender: p.gender,
    occasion_en: p.occasionEn,
    occasion_fr: p.occasionFr,
    name_en: p.nameEn,
    name_fr: p.nameFr,
    description_en: p.descriptionEn,
    description_fr: p.descriptionFr,
    price_ngn: p.priceNgn,
    price_usd: p.priceUsd,
    is_made_to_order: p.isMadeToOrder,
    is_ready_to_wear: p.isReadyToWear,
    ready_sizes: p.readySizes,
    mto_days: p.mtoDays,
    rtw_days: p.rtwDays,
    fabrics: p.fabrics,
    images: p.images,
    is_new_arrival: Boolean(p.isNewArrival),
    is_best_seller: Boolean(p.isBestSeller),
    reviews: p.reviews || [],
  };
}

export async function getLiveProducts(): Promise<Product[]> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return PRODUCTS;

  try {
    const res = await fetch(`${url}/rest/v1/atelier_products?select=*&order=created_at.desc`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    if (!res.ok) return PRODUCTS;
    const rows = (await res.json()) as DbProductRow[];
    if (!Array.isArray(rows) || rows.length === 0) return PRODUCTS;
    return rows.map(mapDbToProduct);
  } catch {
    return PRODUCTS;
  }
}