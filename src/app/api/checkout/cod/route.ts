import { NextResponse } from "next/server";
import {
  calculateAuthoritativeOrder,
  generateOrderNumber,
  saveOrderToSupabase,
  signOrderToken,
  type OrderRecord,
} from "@/lib/orders";
import { buildOrderEmailHtml, sendEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.consentAccepted) {
      return NextResponse.json({ error: "CONSENT_REQUIRED" }, { status: 400 });
    }

    const calc = await calculateAuthoritativeOrder({
      items: body.items,
      zoneId: body.zoneId,
      splitMixedShipping: Boolean(body.splitMixedShipping),
      promoCode: body.promoCode,
    });

    if (!calc.codEligible) {
      return NextResponse.json({ error: "COD_NOT_ELIGIBLE" }, { status: 400 });
    }

    const currency = body.currency === "USD" ? "USD" : "NGN";
    const totalDisplay =
      currency === "USD"
        ? `$${calc.totalUsd.toLocaleString("en-US")}`
        : `₦${calc.totalNgn.toLocaleString("en-NG")}`;

    const orderNumber = generateOrderNumber();
    const locale = body.locale === "fr" ? "fr" : "en";

    const record: OrderRecord = {
      orderNumber,
      customerPhone: String(body.customerPhone || ""),
      customerName: String(body.customerName || ""),
      customerEmail: String(body.customerEmail || ""),
      locale,
      currency,
      paymentMethod: "COD",
      status: "AWAITING_COD_CONFIRMATION",
      totalDisplay,
      itemsSummary: calc.itemsSummary,
      createdAt: new Date().toISOString(),
    };

    await saveOrderToSupabase(record);

    const email = buildOrderEmailHtml({
      locale,
      orderNumber,
      customerName: record.customerName,
      paymentMethod: locale === "fr" ? "Paiement à la livraison" : "Pay on Delivery",
      statusTextEn: "Awaiting WhatsApp phone confirmation before dispatch from Uyo",
      statusTextFr: "En attente de confirmation téléphonique WhatsApp avant expédition",
      totalDisplay,
      itemsSummary: calc.itemsSummary,
    });

    await sendEmail({
      to: record.customerEmail,
      subject: email.subject,
      html: email.html,
    });

    if (process.env.OWNER_ORDER_EMAIL) {
      await sendEmail({
        to: process.env.OWNER_ORDER_EMAIL,
        subject: `[COD ORDER - CONFIRM PHONE] ${orderNumber} (${totalDisplay})`,
        html: `${email.html}<p><strong>Address (${calc.zoneLabelEn}):</strong> ${body.deliveryAddress}</p><p><strong>WhatsApp to confirm:</strong> ${record.customerPhone}</p>`,
        replyTo: record.customerEmail,
      });
    }

    return NextResponse.json({
      orderNumber,
      status: record.status,
      orderToken: signOrderToken(record),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "COD_ERROR" },
      { status: 400 }
    );
  }
}