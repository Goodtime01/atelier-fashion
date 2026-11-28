import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";
import { verifyOrderToken } from "@/lib/orders";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const owner = process.env.OWNER_ORDER_EMAIL || process.env.GMAIL_USER;

    if (body.type === "newsletter") {
      if (!body.email) return NextResponse.json({ error: "EMAIL_REQUIRED" }, { status: 400 });
      if (owner) {
        await sendEmail({
          to: owner,
          subject: `[Atelier Newsletter] New subscriber: ${body.email}`,
          html: `<p>New Atelier List subscriber (${body.locale || "en"}): <strong>${body.email}</strong></p>`,
        });
      }
      return NextResponse.json({ ok: true });
    }

    if (body.type === "measurement-call" || body.type === "contact") {
      if (owner) {
        await sendEmail({
          to: owner,
          subject: `[Atelier ${body.type === "measurement-call" ? "Free Measurement Call" : "Contact"}] ${body.name || ""}`,
          html: `<p><strong>Name:</strong> ${body.name}</p><p><strong>Phone/WhatsApp:</strong> ${body.phone}</p><p><strong>Email:</strong> ${body.email || "-"}</p><p><strong>Message / Preferred Time:</strong> ${body.message || "-"}</p>`,
          replyTo: body.email || undefined,
        });
      }
      return NextResponse.json({ ok: true });
    }

    if (body.type === "track-order") {
      const orderNumber = String(body.orderNumber || "").trim().toUpperCase();
      const phone = String(body.phone || "").trim();

      // 1. Check Supabase if configured
      if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        const res = await fetch(
          `${process.env.SUPABASE_URL}/rest/v1/atelier_orders?order_number=eq.${encodeURIComponent(orderNumber)}&select=*`,
          {
            headers: {
              apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
              Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
            },
            cache: "no-store",
          }
        );
        const rows = await res.json();
        if (Array.isArray(rows) && rows[0]) {
          const row = rows[0];
          const cleanDbPhone = String(row.customer_phone || "").replace(/\D/g, "");
          const cleanInputPhone = phone.replace(/\D/g, "");
          if (cleanDbPhone.endsWith(cleanInputPhone.slice(-8)) || cleanInputPhone.endsWith(cleanDbPhone.slice(-8))) {
            return NextResponse.json({
              found: true,
              order: {
                orderNumber: row.order_number,
                status: row.status,
                totalDisplay: row.total_display,
                paymentMethod: row.payment_method,
                itemsSummary: row.items_summary,
                createdAt: row.created_at,
              },
            });
          }
        }
      }

      // 2. Fallback: verify signed order token passed from browser storage
      if (body.orderToken) {
        const rec = verifyOrderToken(body.orderToken);
        if (rec && rec.orderNumber === orderNumber) {
          return NextResponse.json({ found: true, order: rec });
        }
      }

      return NextResponse.json({ found: false }, { status: 404 });
    }

    return NextResponse.json({ error: "UNKNOWN_FORM_TYPE" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "FORM_ERROR" }, { status: 500 });
  }
}