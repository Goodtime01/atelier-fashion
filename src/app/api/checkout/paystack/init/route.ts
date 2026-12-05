import { NextResponse } from "next/server";
import {
  calculateAuthoritativeOrder,
  generateOrderNumber,
  saveOrderToSupabase,
  signOrderToken,
  type OrderRecord,
} from "@/lib/orders";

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

    const requestedCurrency = body.currency === "USD" ? "USD" : "NGN";
    const usdEnabled = process.env.PAYSTACK_USD_ENABLED === "true";
    const chargeCurrency = requestedCurrency === "USD" && usdEnabled ? "USD" : "NGN";
    const amountMinor =
      chargeCurrency === "USD" ? calc.totalUsd * 100 : calc.totalNgn * 100;

    const orderNumber = generateOrderNumber();
    const reference = `PS-${orderNumber}-${Date.now()}`;
    const totalDisplay =
      chargeCurrency === "USD"
        ? `$${calc.totalUsd.toLocaleString("en-US")}`
        : `₦${calc.totalNgn.toLocaleString("en-NG")}`;

    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json({ error: "PAYSTACK_KEY_MISSING" }, { status: 500 });
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    const psRes = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: body.customerEmail,
        amount: amountMinor,
        currency: chargeCurrency,
        reference,
        callback_url: `${siteUrl}/checkout?verify=${reference}`,
        channels: ["card", "bank_transfer", "ussd"],
        metadata: {
          orderNumber,
          customerName: body.customerName,
          customerPhone: body.customerPhone,
          locale: body.locale === "fr" ? "fr" : "en",
        },
      }),
    });

    const psJson = await psRes.json();
    if (!psRes.ok || !psJson.status) {
      return NextResponse.json(
        { error: psJson.message || "PAYSTACK_INIT_FAILED" },
        { status: 502 }
      );
    }

    const record: OrderRecord = {
      orderNumber,
      customerPhone: String(body.customerPhone || ""),
      customerName: String(body.customerName || ""),
      customerEmail: String(body.customerEmail || ""),
      locale: body.locale === "fr" ? "fr" : "en",
      currency: chargeCurrency,
      paymentMethod: "PAYSTACK",
      status: "PENDING_PAYMENT",
      totalDisplay,
      expectedAmountMinor: amountMinor,
      expectedCurrency: chargeCurrency,
      itemsSummary: calc.itemsSummary,
      createdAt: new Date().toISOString(),
    };

    await saveOrderToSupabase({ ...record, reference });
    const orderToken = signOrderToken(record);

    return NextResponse.json({
      orderNumber,
      reference,
      accessCode: psJson.data.access_code,
      authorizationUrl: psJson.data.authorization_url,
      chargedCurrency: chargeCurrency,
      totalDisplay,
      orderToken,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "INIT_ERROR" },
      { status: 400 }
    );
  }
}