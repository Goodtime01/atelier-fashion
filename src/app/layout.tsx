import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { NewsletterPopup } from "@/components/NewsletterPopup";

export const metadata: Metadata = {
  title: "Atelier Fashion | Nigerian, African & Modest Luxury — From Uyo to the World",
  description:
    "80% Made-to-Order bespoke fashion and 20% Ready-to-Wear luxury tailored in Uyo, Nigeria. Delivered across Uyo, Lagos, Nigeria & Worldwide.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <Script src="https://js.paystack.co/v2/inline.js" strategy="afterInteractive" />
        <Navbar />
        <CartDrawer />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsAppFloat />
        <NewsletterPopup />
      </body>
    </html>
  );
}