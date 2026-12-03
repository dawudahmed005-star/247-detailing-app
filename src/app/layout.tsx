import type { Metadata, Viewport } from "next";
import "./globals.css";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "247 Detailing | Mobile car detailing in London, any hour", template: "%s | 247 Detailing" },
  description: "Specialist mobile detailing for sports and high-end cars across Mayfair, Chelsea, Kensington and the rest of London. Book online 24/7, choose your detailer and track them to your door.",
  openGraph: { siteName: "247 Detailing", locale: "en_GB", type: "website" },
};

export const viewport: Viewport = { themeColor: "#0B0B0C" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>{children}</body>
    </html>
  );
}
