// Prices, car types and the rules that add to a price. Used by the booking page and the server, so both always agree.
import { londonDateStr, londonHour, londonTime, londonWeekday } from "./time";

/** Price bands. Every package has a price for each band; customers never see band names, only their car type. */
export const BANDS = ["small", "medium", "large", "xl"] as const;
export type Band = (typeof BANDS)[number];

/** What customers pick: four sizes, each with plenty of example cars. */
export const VEHICLE_TYPES = [
  { id: "small", label: "Small car", kinds: "City cars and superminis",
    examples: "Fiat 500, VW Polo, VW Up, Toyota Yaris, Toyota Aygo, Mini, Ford Fiesta, Renault Clio, Peugeot 208, Vauxhall Corsa, Kia Picanto, Hyundai i10, Skoda Fabia, Seat Ibiza, Smart", band: "small" },
  { id: "medium", label: "Medium car", kinds: "Hatchbacks, saloons, coupés, convertibles and small SUVs",
    examples: "VW Golf, Audi A3, BMW 1 and 3 Series, Mercedes A and C-Class, Ford Focus, Tesla Model 3, Toyota Corolla, Audi A4, BMW 4 Series, Audi TT, Porsche 911, Nissan Juke, Nissan Qashqai, Audi Q2 and Q3, BMW X1, VW T-Roc, Kia Sportage", band: "medium" },
  { id: "large", label: "Large car", kinds: "Estates, large saloons and mid-size SUVs",
    examples: "BMW 5 Series, Mercedes E-Class, Audi A6, Tesla Model S, BMW 3 and 5 Series Touring, Audi A4 and A6 Avant, Volvo V60 and V90, Skoda Superb and Octavia Estate, Porsche Macan, BMW X3 and X4, Audi Q5, Mercedes GLC, Tesla Model Y, Range Rover Evoque and Velar, Volvo XC60", band: "large" },
  { id: "xl", label: "Extra large", kinds: "Large SUVs, 4x4s, 7-seaters, MPVs and vans",
    examples: "Range Rover, Range Rover Sport, Land Rover Defender and Discovery, BMW X5 and X7, Porsche Cayenne, Audi Q7 and Q8, Mercedes GLE, GLS and G-Class, Volvo XC90, Bentley Bentayga, Ford Galaxy, VW Touran and Sharan, Mercedes V-Class, VW Transporter, Ford Transit Custom, Vauxhall Vivaro", band: "xl" },
] as const;
export type VehicleTypeId = (typeof VEHICLE_TYPES)[number]["id"];

// Car types saved before the four sizes.
const LEGACY: Record<string, VehicleTypeId> = {
  standard: "medium", supercar: "medium", city: "small", hatchback: "medium", coupe: "medium", saloon: "medium", "small-suv": "medium",
  "large-saloon": "large", estate: "large", suv: "large", "4x4": "xl", mpv: "xl", van: "xl",
};

/** Car types for dropdowns (id, label). */
export const SIZES = VEHICLE_TYPES.map((v) => ({ id: v.id as string, label: v.label as string, short: v.label as string }));

export function vehicleType(id: string | null | undefined) {
  const key = (id && LEGACY[id]) || id;
  return VEHICLE_TYPES.find((t) => t.id === key) ?? null;
}
export function bandFor(typeId: string | null | undefined): Band {
  return (vehicleType(typeId)?.band ?? "medium") as Band;
}

export type PricedService = {
  priceSmall: number | null; priceMedium: number | null; priceLarge: number | null; priceXl: number | null;
  priceStandard: number; depositType: string; depositValue: number;
};

export function priceFor(s: PricedService, typeId: string) {
  const band = bandFor(typeId);
  const v = band === "small" ? s.priceSmall : band === "large" ? s.priceLarge : band === "xl" ? s.priceXl : s.priceMedium;
  return v ?? s.priceStandard;
}
export function fromPrice(s: PricedService) {
  return Math.min(...[s.priceSmall, s.priceMedium, s.priceLarge, s.priceXl].filter((x): x is number => x != null), s.priceStandard);
}

/** A first booking is secured with a 20 deposit; returning customers pay everything on the day. */
export const DEPOSIT = 2000;

export function depositFor(s: PricedService, total: number) {
  if (s.depositType === "percent") return Math.round((total * s.depositValue) / 100 / 100) * 100;
  return Math.min(s.depositValue, total);
}

// ── Hours ──────────────────────────────────────────────────────────────
/** Standard hours 07:00–19:00. Bookings starting 19:00–07:00 are out-of-hours call-outs. */
export const DAY_START = 7;
export const DAY_END = 19;
export const OUT_OF_HOURS_MULTIPLIER = 2;
/** Jobs longer than this, and anything marked day-only (ceramic, correction), can't be booked out of hours. */
export const MAX_NIGHT_MINUTES = 240;

export function isOutOfHours(start: Date) {
  const h = londonHour(start);
  return h >= DAY_END || h < DAY_START;
}
export function allowedOutOfHours(service: { nightOk: boolean }, totalMinutes: number) {
  return service.nightOk && totalMinutes <= MAX_NIGHT_MINUTES;
}
/** Latest start for multi-day work (longer than one standard day). */
export const MULTI_DAY_LAST_START = 9;
/** Day-only work: starts 7am–7pm and finishes by 7pm; work longer than a standard day starts 7–9am. */
export function fitsStandardHours(start: Date, totalMinutes: number) {
  const h = londonHour(start);
  if (h < DAY_START || h >= DAY_END) return false;
  if (totalMinutes >= 600) return h <= MULTI_DAY_LAST_START;
  return start.getTime() + totalMinutes * 60000 <= londonTime(londonDateStr(start), DAY_END).getTime();
}

// ── Travel ─────────────────────────────────────────────────────────────
export const BASE = { label: "Colindale, NW9", lat: 51.5953, lng: -0.2499 };
/** No travel charge within this many miles of the base. */
export const FREE_MILES = 20;
/** Charge per mile beyond FREE_MILES (pence), counted one way. */
export const PER_MILE = 100;
/** Beyond this, we quote by hand. */
export const MAX_MILES = 60;
/** TfL Congestion Charge (from 2 January 2026). Added when the job is inside the zone during charging hours. */
export const CONGESTION_CHARGE = 1800;

export function travelFee(miles: number | null) {
  if (miles == null || miles <= FREE_MILES) return 0;
  return Math.ceil(miles - FREE_MILES) * PER_MILE;
}

/** Congestion Charge hours: 07:00–18:00 weekdays, 12:00–18:00 weekends. */
export function inChargingHours(start: Date, end: Date): boolean {
  for (let t = start.getTime(); t < end.getTime(); t += 30 * 60000) {
    const d = new Date(t), h = londonHour(d), wd = londonWeekday(d);
    const weekend = wd === 0 || wd === 6;
    if ((!weekend && h >= 7 && h < 18) || (weekend && h >= 12 && h < 18)) return true;
  }
  return false;
}

// ── The whole price ────────────────────────────────────────────────────
export type QuoteLine = { label: string; amount: number; kind: "package" | "extra" | "out_of_hours" | "travel" | "congestion" };
export type Quote = { lines: QuoteLine[]; total: number; outOfHours: boolean; miles: number | null };

export function quote(opts: {
  service: PricedService & { name: string }; typeId: string; addons: { name: string; price: number }[];
  start?: Date | null; durationMins?: number; miles?: number | null; congestionZone?: boolean;
}): Quote {
  const lines: QuoteLine[] = [{ label: opts.service.name, amount: priceFor(opts.service, opts.typeId), kind: "package" }];
  for (const a of opts.addons) lines.push({ label: a.name, amount: a.price, kind: "extra" });
  const work = lines.reduce((s, l) => s + l.amount, 0);
  const ooh = !!opts.start && isOutOfHours(opts.start);
  if (ooh) lines.push({ label: "Out-of-hours call-out (7pm to 7am, double rate)", amount: work * (OUT_OF_HOURS_MULTIPLIER - 1), kind: "out_of_hours" });
  const travel = travelFee(opts.miles ?? null);
  if (travel) lines.push({ label: `Travel beyond ${FREE_MILES} miles (${Math.ceil((opts.miles ?? 0) - FREE_MILES)} miles)`, amount: travel, kind: "travel" });
  if (opts.congestionZone && opts.start) {
    const end = new Date(opts.start.getTime() + (opts.durationMins ?? 60) * 60000);
    if (inChargingHours(opts.start, end)) lines.push({ label: "Congestion Charge", amount: CONGESTION_CHARGE, kind: "congestion" });
  }
  return { lines, total: lines.reduce((s, l) => s + l.amount, 0), outOfHours: ooh, miles: opts.miles ?? null };
}

// ── Display ────────────────────────────────────────────────────────────
/** Prices on the website show the number only (no £ sign). */
export function price(pence: number) {
  const v = pence / 100;
  return v.toLocaleString("en-GB", { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 });
}
/** With the £ sign: receipts, emails and the back office. */
export function gbp(pence: number, opts: { decimals?: boolean } = {}) {
  const v = pence / 100;
  const decimals = opts.decimals ?? !Number.isInteger(v);
  return "£" + v.toLocaleString("en-GB", { minimumFractionDigits: decimals ? 2 : 0, maximumFractionDigits: decimals ? 2 : 0 });
}

export const PLANS = [
  { id: "essential", name: "Monthly", price: 5500, perMonth: 1, summary: "One Mini Valet every month", perks: ["Same detailer every visit", "Fixed day and time that suits you", "10% off extras"] },
  { id: "fortnightly", name: "Fortnightly", price: 9900, perMonth: 2, summary: "A Mini Valet every two weeks", perks: ["Same detailer every visit", "Priority on weekend slots", "10% off extras"], featured: true },
  { id: "weekly", name: "Weekly", price: 18900, perMonth: 4, summary: "A Mini Valet every week", perks: ["Priority booking", "Free interior deep clean every quarter", "15% off detailing packages"] },
] as const;
export type PlanId = (typeof PLANS)[number]["id"];

export function durationLabel(mins: number) {
  if (mins >= 720) return "1–2 days";
  if (mins >= 420) return "1 day";
  const steps: [number, string][] = [[60, "About 1 hr"], [90, "1–1.5 hrs"], [120, "1.5–2 hrs"], [180, "2.5–3 hrs"], [240, "3–4 hrs"], [300, "4–5 hrs"], [360, "5–6 hrs"]];
  return (steps.find(([m]) => mins <= m) ?? [0, "6–7 hrs"])[1];
}
