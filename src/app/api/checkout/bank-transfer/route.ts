import { NextResponse } from "next/server";
import {
  calculateAuthoritativeOrder,
  generateOrderNumber,
  saveOrderToSupabase,
  signOrderToken,
  type OrderRecord,
} from "@/lib/orders";
import { buildOrderEmailHtml, sendEmail } from "@/lib/email";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "application/pdf"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const payload = JSON.parse(String(form.get("payload") || "{}"));
    const proof = form.get("proof") as File | null;

    if (!payload.consentAccepted) {
      return NextResponse.json({ error: "CONSENT_REQUIRED" }, { status: 400 });
    }
    if (!proof || !ALLOWED_TYPES.has(proof.type) || proof.size > MAX_SIZE_BYTES) {
      return NextResponse.json({ error: "INVALID_PROOF_FILE" }, { status: 400 });
    }

    const calc = await calculateAuthoritativeOrder({
      items: payload.items,
      zoneId: payload.zoneId,
      splitMixedShipping: Boolean(payload.splitMixedShipping),
      promoCode: payload.promoCode,
    });

    const currency = payload.currency === "USD" ? "USD" : "NGN";
    const totalDisplay =
      currency === "USD"
        ? `$${calc.totalUsd.toLocaleString("en-US")}`
        : `₦${calc.totalNgn.toLocaleString("en-NG")}`;

    const orderNumber = generateOrderNumber();
    const locale = payload.locale === "fr" ? "fr" : "en";

    const record: OrderRecord = {
      orderNumber,
      customerPhone: String(payload.customerPhone || ""),
      customerName: String(payload.customerName || ""),
      customerEmail: String(payload.customerEmail || ""),
      locale,
      currency,
      paymentMethod: "BANK_TRANSFER",
      status: "AWAITING_BANK_VERIFICATION",
      totalDisplay,
      itemsSummary: calc.itemsSummary,
      createdAt: new Date().toISOString(),
    };

    await saveOrderToSupabase(record);

    const email = buildOrderEmailHtml({
      locale,
      orderNumber,
      customerName: record.customerName,
      paymentMethod: locale === "fr" ? "Virement Bancaire" : "Bank Transfer",
      statusTextEn: "Receipt uploaded — Pending bank alert verification (tailoring begins once confirmed)",
      statusTextFr: "Reçu envoyé — Vérification du virement en cours (confection dès confirmation)",
      totalDisplay,
      itemsSummary: calc.itemsSummary,
    });

    await sendEmail({
      to: record.customerEmail,
      subject: email.subject,
      html: email.html,
    });

    if (process.env.OWNER_ORDER_EMAIL) {
      const proofBuffer = Buffer.from(await proof.arrayBuffer());
      await sendEmail({
        to: process.env.OWNER_ORDER_EMAIL,
        subject: `[VERIFY BANK TRANSFER] ${orderNumber} (${totalDisplay})`,
        html: `${email.html}<p><strong>Address (${calc.zoneLabelEn}):</strong> ${payload.deliveryAddress}</p><p><strong>WhatsApp:</strong> ${record.customerPhone}</p>`,
        replyTo: record.customerEmail,
        attachments: [
          {
            filename: `${orderNumber}-${proof.name}`,
            content: proofBuffer,
            contentType: proof.type,
          },
        ],
      });
    }

    return NextResponse.json({
      orderNumber,
      status: record.status,
      orderToken: signOrderToken(record),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "BANK_TRANSFER_ERROR" },
      { status: 400 }
    );
  }
}