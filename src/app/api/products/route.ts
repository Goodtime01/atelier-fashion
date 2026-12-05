import { NextResponse } from "next/server";
import { PRODUCTS, type Product } from "@/data/catalog";
import { getLiveProducts, mapProductToDb } from "@/lib/supabaseProducts";

function checkAdmin(req: Request) {
  const expected = process.env.ADMIN_PASSWORD;
  const given = req.headers.get("x-admin-password");
  return Boolean(expected && given && given === expected);
}

export async function GET() {
  const products = await getLiveProducts();
  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  if (!checkAdmin(req)) {
    return NextResponse.json({ error: "WRONG_ADMIN_PASSWORD" }, { status: 401 });
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return NextResponse.json({ error: "SUPABASE_NOT_CONFIGURED" }, { status: 500 });
  }

  const body = await req.json();
  const rows =
    body.action === "seed"
      ? PRODUCTS.map(mapProductToDb)
      : [mapProductToDb(body.product as Product)];

  const res = await fetch(`${url}/rest/v1/atelier_products?on_conflict=id`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify(rows),
  });

  if (!res.ok) {
    const msg = await res.text();
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!checkAdmin(req)) {
    return NextResponse.json({ error: "WRONG_ADMIN_PASSWORD" }, { status: 401 });
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!url || !key || !id) {
    return NextResponse.json({ error: "MISSING_ID" }, { status: 400 });
  }

  await fetch(`${url}/rest/v1/atelier_products?id=eq.${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });

  return NextResponse.json({ ok: true });
}