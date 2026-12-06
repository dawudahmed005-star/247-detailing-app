export const site = {
  name: "247 Detailing",
  url: process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === "production" ? "https://247detailing.co.uk" : "http://localhost:3000"),
  phone: process.env.NEXT_PUBLIC_PHONE || "",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "447417550300",
  email: process.env.NEXT_PUBLIC_EMAIL || "info@247detailing.co.uk",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM || "",
  tiktok: process.env.NEXT_PUBLIC_TIKTOK || "",
  facebook: process.env.NEXT_PUBLIC_FACEBOOK || "",
  insured: process.env.NEXT_PUBLIC_INSURED === "true",
};

export function whatsappLink(text?: string) {
  if (!site.whatsapp) return "/quote";
  const n = site.whatsapp.replace(/[^\d]/g, "").replace(/^0/, "44");
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
