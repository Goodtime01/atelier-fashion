import { NextResponse } from "next/server";
import { verifyOrderToken } from "@/lib/orders";
import { buildOrderEmailHtml, sendEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const { reference, orderToken } = await req.json();
    if (!reference) {
      return NextResponse.json({ error: "MISSING_REFERENCE" }, { status: 400 });
    }

    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json({ error: "PAYSTACK_KEY_MISSING" }, { status: 500 });
    }

    const psRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: { Authorization: `Bearer ${secretKey}` },
        cache: "no-store",
      }
    );

    const psJson = await psRes.json();
    if (!psRes.ok || !psJson.status || psJson.data?.status !== "success") {
      return NextResponse.json({ verified: false, error: "PAYMENT_NOT_SUCCESSFUL" }, { status: 400 });
    }

    const record = orderToken ? verifyOrderToken(orderToken) : null;
    if (
      record?.expectedAmountMinor &&
      (Number(psJson.data.amount) !== record.expectedAmountMinor ||
        psJson.data.currency !== record.expectedCurrency)
    ) {
      return NextResponse.json({ verified: false, error: "AMOUNT_MISMATCH" }, { status: 400 });
    }

    if (record) {
      const email = buildOrderEmailHtml({
        locale: record.locale,
        orderNumber: record.orderNumber,
        customerName: record.customerName,
        paymentMethod: "Paystack",
        statusTextEn: "Paid — Ready for Uyo Atelier Processing",
        statusTextFr: "Payé — Pris en charge par l'atelier d'Uyo",
        totalDisplay: record.totalDisplay,
        itemsSummary: record.itemsSummary,
      });

      await sendEmail({
        to: record.customerEmail,
        subject: email.subject,
        html: email.html,
      });

      if (process.env.OWNER_ORDER_EMAIL) {
        await sendEmail({
          to: process.env.OWNER_ORDER_EMAIL,
          subject: `[PAID ORDER] ${record.orderNumber} (${record.totalDisplay})`,
          html: `${email.html}<p><strong>Phone/WhatsApp:</strong> ${record.customerPhone}</p>`,
          replyTo: record.customerEmail,
        });
      }

      if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        await fetch(
          `${process.env.SUPABASE_URL}/rest/v1/atelier_orders?order_number=eq.${record.orderNumber}`,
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

    return NextResponse.json({
      verified: true,
      orderNumber: record?.orderNumber || psJson.data?.metadata?.orderNumber || reference,
    });
  } catch {
    return NextResponse.json({ verified: false, error: "VERIFY_ERROR" }, { status: 500 });
  }
}