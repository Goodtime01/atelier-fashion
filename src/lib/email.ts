import nodemailer from "nodemailer";
import type { Locale } from "@/i18n/translations";

export interface EmailAttachment {
  filename: string;
  content: Buffer;
  contentType: string;
}

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
  attachments?: EmailAttachment[];
}

async function sendViaGmail(input: SendEmailInput) {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    console.warn("Gmail credentials missing in env — skipped email:", input.subject);
    return;
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: `"Atelier Fashion" <${process.env.EMAIL_FROM || process.env.GMAIL_USER}>`,
    to: input.to,
    replyTo: input.replyTo,
    subject: input.subject,
    html: input.html,
    attachments: input.attachments,
  });
}

/*
// PHASE 2 (BREVO INTEGRATION POINT):
// When ready to switch from Gmail to Brevo:
// 1. Set EMAIL_PROVIDER=brevo and BREVO_API_KEY in Vercel Environment Variables
// 2. Uncomment this block and call it in sendEmail() below
async function sendViaBrevo(input: SendEmailInput) {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY || "",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: "Atelier Fashion", email: process.env.EMAIL_FROM },
      to: [{ email: input.to }],
      subject: input.subject,
      htmlContent: input.html,
      attachment: input.attachments?.map((a) => ({
        name: a.filename,
        content: a.content.toString("base64"),
      })),
    }),
  });
  if (!res.ok) throw new Error(`Brevo error: ${res.status}`);
}
*/

export async function sendEmail(input: SendEmailInput) {
  const provider = process.env.EMAIL_PROVIDER || "gmail";
  if (provider === "brevo") {
    // Switch to sendViaBrevo(input) in Phase 2
    console.warn("EMAIL_PROVIDER=brevo selected. Uncomment sendViaBrevo in src/lib/email.ts.");
  }
  await sendViaGmail(input);
}

export function buildOrderEmailHtml(params: {
  locale: Locale;
  orderNumber: string;
  customerName: string;
  paymentMethod: string;
  statusTextEn: string;
  statusTextFr: string;
  totalDisplay: string;
  itemsSummary: string[];
}) {
  const isFr = params.locale === "fr";
  const subject = isFr
    ? `Atelier Fashion — Commande ${params.orderNumber}`
    : `Atelier Fashion — Order ${params.orderNumber}`;

  const html = `
    <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; background: #FAF6F0; color: #0D0D0D; padding: 28px; border: 1px solid #E5DCCB;">
      <h2 style="margin: 0 0 8px; color: #0D0D0D;">ATELIER FASHION</h2>
      <p style="margin: 0 0 20px; font-size: 12px; letter-spacing: 2px; color: #A4843D;">
        ${isFr ? "D'UYO AU MONDE ENTIER" : "FROM UYO TO THE WORLD"}
      </p>
      <p style="font-family: sans-serif; font-size: 15px;">
        ${isFr ? `Bonjour ${params.customerName},` : `Hello ${params.customerName},`}
      </p>
      <p style="font-family: sans-serif; font-size: 15px;">
        ${
          isFr
            ? `Nous avons bien reçu votre commande <strong>${params.orderNumber}</strong>.`
            : `Thank you! We have received your order <strong>${params.orderNumber}</strong>.`
        }
      </p>
      <div style="background: #FFFFFF; padding: 16px; border-radius: 6px; margin: 16px 0; font-family: sans-serif; font-size: 14px;">
        <p style="margin: 4px 0;"><strong>${isFr ? "Statut :" : "Status:"}</strong> ${isFr ? params.statusTextFr : params.statusTextEn}</p>
        <p style="margin: 4px 0;"><strong>${isFr ? "Paiement :" : "Payment:"}</strong> ${params.paymentMethod}</p>
        <p style="margin: 4px 0;"><strong>Total :</strong> ${params.totalDisplay}</p>
        <hr style="border: none; border-top: 1px solid #EEE; margin: 12px 0;" />
        <ul style="padding-left: 18px; margin: 0;">
          ${params.itemsSummary.map((line) => `<li style="margin-bottom: 6px;">${line}</li>`).join("")}
        </ul>
      </div>
      <p style="font-family: sans-serif; font-size: 14px;">
        ${
          isFr
            ? "Notre équipe d'Uyo vous contactera très vite sur WhatsApp pour confirmer la suite."
            : "Our Uyo studio team will contact you on WhatsApp shortly with updates."
        }
      </p>
    </div>
  `;

  return { subject, html };
}