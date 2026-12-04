import { BASE, FREE_MILES, MAX_MILES, travelFee } from "./pricing";
// UK postcode helpers. Lookups use postcodes.io (free, no key).
const PC_RE = /^([A-Z]{1,2}\d[A-Z\d]?)\s*(\d[A-Z]{2})$/;

export function normalisePostcode(input: string): string | null {
  const s = input.toUpperCase().replace(/\s+/g, "").trim();
  const m = s.match(/^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/);
  return m ? `${m[1]} ${m[2]}` : null;
}

export function outward(pc: string) {
  return pc.split(" ")[0];
}

// London and nearby postcode areas we cover. Edit to change the service area.
// Postcode areas mostly within 20 miles of Colindale (used only if the distance lookup is down).
const COVERED_AREAS = ["E", "EC", "N", "NW", "SE", "SW", "W", "WC", "UB", "HA", "TW", "EN", "WD"];

export function isCovered(pc: string): boolean {
  const area = outward(pc).match(/^[A-Z]+/)?.[0] ?? "";
  return COVERED_AREAS.includes(area);
}

// Postcode districts wholly or partly inside the Congestion Charge zone.
const CCZ = ["W1", "WC1", "WC2", "EC1", "EC2", "EC3", "EC4", "SW1", "SE1", "NW1", "N1", "E1"];
export function maybeInCongestionZone(pc: string): boolean {
  const o = outward(pc);
  return CCZ.some((d) => o === d || (o.startsWith(d) && /^[A-Z]$/.test(o.slice(d.length))));
}

export async function lookupPostcode(pc: string): Promise<{ lat: number; lng: number; district?: string } | null> {
  try {
    const r = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(pc)}`, { signal: AbortSignal.timeout(4000) });
    if (!r.ok) return null;
    const j = await r.json();
    return { lat: j.result.latitude, lng: j.result.longitude, district: j.result.admin_district };
  } catch {
    return null;
  }
}

/** Straight-line miles from our base in Colindale, NW9. */
export function milesFromBase(p: { lat: number; lng: number }) {
  return haversineKm(BASE, p) / 1.609344;
}

export type Coverage = { postcode: string; lat: number | null; lng: number | null; district: string | null; miles: number | null; zone: "free" | "extra" | "quote"; travel: number; congestion: boolean };

/** Where a postcode sits: inside our free zone, outside it with a mileage charge, or too far to book online. */
export async function coverage(pc: string): Promise<Coverage> {
  const geo = await lookupPostcode(pc);
  const congestion = maybeInCongestionZone(pc);
  if (!geo) {
    // Lookup failed: fall back to postcode areas, no travel charge.
    return { postcode: pc, lat: null, lng: null, district: null, miles: null, zone: isCovered(pc) ? "free" : "quote", travel: 0, congestion };
  }
  const miles = Math.round(milesFromBase(geo) * 10) / 10;
  const zone = miles <= FREE_MILES ? "free" : miles <= MAX_MILES ? "extra" : "quote";
  return { postcode: pc, lat: geo.lat, lng: geo.lng, district: geo.district ?? null, miles, zone, travel: travelFee(miles), congestion };
}

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371, toR = (x: number) => (x * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat), dLng = toR(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Rough London driving ETA: road distance ≈ 1.35 × straight line, average 18 km/h. */
export function etaMinutes(km: number) {
  return Math.max(2, Math.round(((km * 1.35) / 18) * 60));
}

export { PC_RE };
