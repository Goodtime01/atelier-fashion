import crypto from "crypto";

import { getLiveProducts } from "@/lib/supabaseProducts";


import { PRODUCTS, SHIPPING_ZONES, STORE_CONFIG, type FulfillmentKey } from "@/data/catalog";
import type { Currency } from "@/store/useAtelierStore";
import type { Locale } from "@/i18n/translations";

export interface CheckoutItemPayload {
  productId: string;
  fulfillment: FulfillmentKey;
  fabricId: string;
  sizeLabel: string;
  measurements?: Record<string, string>;
  measurementsLater?: boolean;
  quantity: number;
}

export interface CalculatedOrder {
  subtotalNgn: number;
  subtotalUsd: number;
  deliveryNgn: number;
  deliveryUsd: number;
  discountNgn: number;
  discountUsd: number;
  totalNgn: number;
  totalUsd: number;
  hasMto: boolean;
  hasRtw: boolean;
  codEligible: boolean;
  zoneLabelEn: string;
  zoneLabelFr: string;
  itemsSummary: string[];
}

async function calculateAuthoritativeOrder(input: {
  items: CheckoutItemPayload[];
  zoneId: string;
  splitMixedShipping?: boolean;
  promoCode?: string;
}): CalculatedOrder {
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new Error("EMPTY_CART");
  }

  const zone = SHIPPING_ZONES.find((z) => z.id === input.zoneId);
  if (!zone) throw new Error("INVALID_SHIPPING_ZONE");

  let subtotalNgn = 0;
  let subtotalUsd = 0;
  let hasMto = false;
  let hasRtw = false;
  const itemsSummary: string[] = [];

const liveProducts = await getLiveProducts();
  for (const item of input.items) {
    const product = liveProducts.find(p) => p.id === item.product(Id);
    if (!product) throw new Error("PRODUCT_NOT_FOUND");
    const qty = Math.max(1, Math.min(20, Number(item.quantity) || 1));

    if (item.fulfillment === "ready-to-wear") {
      if (!product.isReadyToWear) throw new Error("RTW_NOT_AVAILABLE");
      hasRtw = true;
    } else {
      hasMto = true;
    }

    const fabric = product.fabrics.find((f) => f.id === item.fabricId) || product.fabrics[0];
    const unitNgn = product.priceNgn + (fabric?.extraNgn || 0);
    const unitUsd = product.priceUsd + (fabric?.extraUsd || 0);

    subtotalNgn += unitNgn * qty;
    subtotalUsd += unitUsd * qty;

    const measText = item.measurementsLater
      ? "Measurements via WhatsApp (24h)"
      : item.measurements && Object.keys(item.measurements).length > 0
      ? `Custom (${JSON.stringify(item.measurements)})`
      : item.sizeLabel;

    itemsSummary.push(
      `${qty}x ${product.nameEn} [${item.fulfillment}] — ${fabric?.nameEn || "Standard"} — Size: ${measText}`
    );
  }

  const multiplier = hasMto && hasRtw && input.splitMixedShipping ? 2 : 1;
  const deliveryNgn = zone.feeNgn * multiplier;
  const deliveryUsd = zone.feeUsd * multiplier;

  const cleanPromo = (input.promoCode || "").trim().toUpperCase();
  const promoPct = STORE_CONFIG.promoCodes[cleanPromo] || 0;
  const discountNgn = Math.round((subtotalNgn * promoPct) / 100);
  const discountUsd = Math.round((subtotalUsd * promoPct) / 100);

  const totalNgn = Math.max(0, subtotalNgn + deliveryNgn - discountNgn);
  const totalUsd = Math.max(0, subtotalUsd + deliveryUsd - discountUsd);

  // COD allowed ONLY for Ready-to-Wear in Uyo/Lagos under ₦250,000
  const codEligible = zone.codEligible && !hasMto && subtotalNgn <= 250000;

  return {
    subtotalNgn,
    subtotalUsd,
    deliveryNgn,
    deliveryUsd,
    discountNgn,
    discountUsd,
    totalNgn,
    totalUsd,
    hasMto,
    hasRtw,
    codEligible,
    zoneLabelEn: zone.labelEn,
    zoneLabelFr: zone.labelFr,
    itemsSummary,
  };
}

export function generateOrderNumber(): string {
  const yr = new Date().getFullYear();
  const rnd = Math.floor(1000 + Math.random() * 9000);
  return `ATL-${yr}-${rnd}`;
}

function getSecret(): string {
  return (
    process.env.ORDER_SIGNING_SECRET ||
    process.env.PAYSTACK_SECRET_KEY ||
    "atelier-dev-signing-secret"
  );
}

export interface OrderRecord {
  orderNumber: string;
  customerPhone: string;
  customerName: string;
  customerEmail: string;
  locale: Locale;
  currency: Currency;
  paymentMethod: "PAYSTACK" | "BANK_TRANSFER" | "COD";
  status: string;
  totalDisplay: string;
  expectedAmountMinor?: number;
  expectedCurrency?: string;
  itemsSummary: string[];
  createdAt: string;
}

export function signOrderToken(order: OrderRecord): string {
  const payload = Buffer.from(JSON.stringify(order)).toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyOrderToken(token: string): OrderRecord | null {
  try {
    const [payload, sig] = token.split(".");
    if (!payload || !sig) return null;
    const expected = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
    if (expected.length !== sig.length) return null;
    if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return null;
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as OrderRecord;
  } catch {
    return null;
  }
}

/** Optional Supabase REST persistence (runs automatically if SUPABASE_URL is set) */
export async function saveOrderToSupabase(order: OrderRecord & { reference?: string }) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return;

  await fetch(`${url}/rest/v1/atelier_orders`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      order_number: order.orderNumber,
      customer_phone: order.customerPhone,
      customer_name: order.customerName,
      customer_email: order.customerEmail,
      locale: order.locale,
      currency: order.currency,
      payment_method: order.paymentMethod,
      status: order.status,
      total_display: order.totalDisplay,
      paystack_reference: order.reference || null,
      items_summary: order.itemsSummary,
    }),
  }).catch((err) => console.error("Supabase insert warning:", err));
}