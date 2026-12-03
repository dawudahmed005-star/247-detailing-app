export const SIZES = [
  { id: "standard", label: "Coupé, hatch or saloon", short: "Coupé / saloon" },
  { id: "suv", label: "SUV, estate or 4x4", short: "SUV / estate" },
  { id: "supercar", label: "Supercar or large luxury", short: "Supercar" },
] as const;
export type SizeId = (typeof SIZES)[number]["id"];

export type PricedService = {
  priceStandard: number; priceSuv: number; priceSupercar: number;
  depositType: string; depositValue: number;
};

export function priceFor(s: PricedService, size: string) {
  if (size === "suv") return s.priceSuv;
  if (size === "supercar") return s.priceSupercar;
  return s.priceStandard;
}

export function depositFor(s: PricedService, total: number) {
  if (s.depositType === "percent") return Math.round((total * s.depositValue) / 100 / 100) * 100;
  return Math.min(s.depositValue, total);
}

export function gbp(pence: number, opts: { decimals?: boolean } = {}) {
  const v = pence / 100;
  const decimals = opts.decimals ?? !Number.isInteger(v);
  return "£" + v.toLocaleString("en-GB", { minimumFractionDigits: decimals ? 2 : 0, maximumFractionDigits: decimals ? 2 : 0 });
}

export const PLANS = [
  { id: "essential", name: "Essential", price: 6900, perMonth: 1, summary: "One Maintenance detail a month", perks: ["Same detailer every visit", "Book any slot, day or night", "10% off add-ons"] },
  { id: "fortnightly", name: "Fortnightly", price: 12900, perMonth: 2, summary: "Two Maintenance details a month", perks: ["Same detailer every visit", "Priority weekend and evening slots", "10% off add-ons"], featured: true },
  { id: "weekly", name: "Weekly Keeper", price: 23900, perMonth: 4, summary: "A Maintenance detail every week", perks: ["Priority booking, 24/7", "Free interior deep clean every quarter", "15% off Enhancement and Ceramic"] },
] as const;
export type PlanId = (typeof PLANS)[number]["id"];

export function durationLabel(mins: number) {
  if (mins >= 600) return "1–2 days";
  if (mins >= 420) return "1 day";
  const h = mins / 60;
  return h <= 1.5 ? "1–1.5 hrs" : `${Math.floor(h)}–${Math.ceil(h + 0.5)} hrs`;
}
