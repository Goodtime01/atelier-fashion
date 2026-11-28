import crypto from "crypto";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature") || "";
  const secret = process.env.PAYSTACK_SECRET_KEY || "";

  if (!secret || !/^[0-9a-f]{128}$/i.test(signature)) {
    return NextResponse.json({ error: "INVALID_SIGNATURE" }, { status: 401 });
  }

  const expected = crypto.createHmac("sha512", secret).update(rawBody).digest();
  const actual = Buffer.from(signature, "hex");

  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
    return NextResponse.json({ error: "INVALID_SIGNATURE" }, { status: 401 });
  }

  const event = JSON.parse(rawBody);
  if (event.event === "charge.success" && event.data?.status === "success") {
    const reference = event.data.reference;
    if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY && reference) {
      await fetch(
        `${process.env.SUPABASE_URL}/rest/v1/atelier_orders?paystack_reference=eq.${encodeURIComponent(reference)}`,
        {
          method: "PATCH",
          headers: {
            apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
            Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: "PAID" }),
        }
      ).catch(() => {});
    }
  }

  return NextResponse.json({ received: true });
}