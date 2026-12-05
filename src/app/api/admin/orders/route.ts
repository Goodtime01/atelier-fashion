import { NextResponse } from "next/server";

function checkAdmin(req: Request) {
  const expected = process.env.ADMIN_PASSWORD;
  const given = req.headers.get("x-admin-password");
  return Boolean(expected && given && given === expected);
}

export async function GET(req: Request) {
  if (!checkAdmin(req)) {
    return NextResponse.json({ error: "WRONG_ADMIN_PASSWORD" }, { status: 401 });
  }
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ orders: [] });

  const res = await fetch(`${url}/rest/v1/atelier_orders?select=*&order=created_at.desc`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    cache: "no-store",
  });
  const orders = await res.json();
  return NextResponse.json({ orders: Array.isArray(orders) ? orders : [] });
}

export async function PATCH(req: Request) {
  if (!checkAdmin(req)) {
    return NextResponse.json({ error: "WRONG_ADMIN_PASSWORD" }, { status: 401 });
  }
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ error: "NO_DB" }, { status: 500 });

  const { orderNumber, status } = await req.json();
  await fetch(
    `${url}/rest/v1/atelier_orders?order_number=eq.${encodeURIComponent(orderNumber)}`,
    {
      method: "PATCH",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    }
  );
  return NextResponse.json({ ok: true });
}