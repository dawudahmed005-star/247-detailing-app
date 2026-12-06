// Number plate lookup through the DVSA MOT history API (free; register at documentation.history.mot.api.gov.uk).
// Set these four in Netlify > Site configuration > Environment variables; until then the reg box stays hidden:
//   DVSA_CLIENT_ID, DVSA_CLIENT_SECRET, DVSA_API_KEY, DVSA_TOKEN_URL (the full token URL from DVSA's email)
import { sizeForCar, sizeFromBody } from "./carSizes";

const BASE = "https://history.mot.api.gov.uk/v1/trade/vehicles/registration/";
const SCOPE = "https://tapi.dvsa.gov.uk/.default";

const dvsaOn = () =>
  !!(process.env.DVSA_CLIENT_ID && process.env.DVSA_CLIENT_SECRET && process.env.DVSA_API_KEY && process.env.DVSA_TOKEN_URL);
// Check Car Details (api.checkcardetails.co.uk): paid per successful lookup, returns body type. Set CHECKCARDETAILS_API_KEY in Netlify.
const ccdOn = () => !!process.env.CHECKCARDETAILS_API_KEY;
export const regLookupEnabled = () => ccdOn() || dvsaOn();

let token: { value: string; until: number } | null = null;
async function accessToken() {
  if (token && token.until > Date.now() + 60_000) return token.value;
  const res = await fetch(process.env.DVSA_TOKEN_URL!, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: process.env.DVSA_CLIENT_ID!, client_secret: process.env.DVSA_CLIENT_SECRET!, scope: SCOPE }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`token ${res.status}`);
  const j = (await res.json()) as { access_token: string; expires_in: number };
  token = { value: j.access_token, until: Date.now() + (j.expires_in ?? 3600) * 1000 };
  return token.value;
}

export const cleanReg = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
const titleCase = (s: string) => s.toLowerCase().replace(/\b([a-z])/g, (c) => c.toUpperCase());

export type RegResult =
  | { ok: true; reg: string; make: string; model: string; colour: string; size: string | null; why: string }
  | { ok: false; reason: "off" | "invalid" | "not_found" | "busy" | "error" };

const cache = new Map<string, { at: number; r: RegResult }>();

/** Finds the first value whose key matches, anywhere in a JSON answer. */
function pick(o: unknown, re: RegExp, depth = 0): string {
  if (!o || typeof o !== "object" || depth > 5) return "";
  for (const [k, v] of Object.entries(o as Record<string, unknown>)) {
    if (re.test(k) && (typeof v === "string" || typeof v === "number") && String(v).trim()) return String(v).trim();
  }
  for (const v of Object.values(o as Record<string, unknown>)) {
    const r = pick(v, re, depth + 1);
    if (r) return r;
  }
  return "";
}

type Car = { make: string; model: string; colour: string; body: string };

async function fromCheckCarDetails(reg: string): Promise<Car | "not_found" | null> {
  for (const endpoint of [process.env.CHECKCARDETAILS_ENDPOINT || "vehiclespecs", "ukvehicledata"]) {
    try {
      const url = `${process.env.CHECKCARDETAILS_BASE || "https://api.checkcardetails.co.uk"}/vehicledata/${endpoint}?apikey=${encodeURIComponent(process.env.CHECKCARDETAILS_API_KEY!)}&vrm=${encodeURIComponent(reg)}`;
      const res = await fetch(url, { headers: { Accept: "application/json" }, cache: "no-store" });
      if (res.status === 404) return "not_found";
      if (!res.ok) continue;
      const j = await res.json();
      const make = pick(j, /^(make|manufacturer|dvlaMake)$/i), model = pick(j, /^(model|modelName|dvlaModel|range)$/i);
      const body = pick(j, /^(bodyStyle|bodyType|body_style|body|dvlaBodyType)$/i);
      if (make) return { make, model, colour: pick(j, /^(colour|color|primaryColour)$/i), body };
    } catch { /* try the next one */ }
  }
  return null;
}

async function fromDvsa(reg: string): Promise<Car | "not_found" | "busy" | null> {
  try {
    const res = await fetch(BASE + encodeURIComponent(reg), {
      headers: { Authorization: `Bearer ${await accessToken()}`, "X-API-Key": process.env.DVSA_API_KEY!, Accept: "application/json" },
      cache: "no-store",
    });
    if (res.status === 404) return "not_found";
    if (res.status === 429) return "busy";
    if (!res.ok) return null;
    const v = (await res.json()) as { make?: string; model?: string; primaryColour?: string };
    return { make: v.make ?? "", model: v.model ?? "", colour: v.primaryColour ?? "", body: "" };
  } catch {
    return null;
  }
}

export async function lookupReg(raw: string): Promise<RegResult> {
  if (!regLookupEnabled()) return { ok: false, reason: "off" };
  const reg = cleanReg(raw);
  if (!/^[A-Z0-9]{2,8}$/.test(reg)) return { ok: false, reason: "invalid" };
  const hit = cache.get(reg);
  if (hit && Date.now() - hit.at < 24 * 3600_000) return hit.r;
  let car: Car | "not_found" | "busy" | null = null;
  if (ccdOn()) car = await fromCheckCarDetails(reg);
  if ((car === null || car === "not_found") && dvsaOn()) {
    const d = await fromDvsa(reg);
    if (d !== null) car = d;
  }
  if (car === "not_found") return { ok: false, reason: "not_found" };
  if (car === "busy") return { ok: false, reason: "busy" };
  if (!car) return { ok: false, reason: "error" };
  const make = titleCase(car.make), model = car.model.toUpperCase();
  const byModel = sizeForCar(make, model);
  const size = sizeFromBody(byModel?.size ?? null, car.body);
  const why = byModel?.why || (car.body ? car.body.toLowerCase() : "");
  const r: RegResult = { ok: true, reg, make, model: titleCase(model), colour: titleCase(car.colour), size, why };
  cache.set(reg, { at: Date.now(), r });
  return r;
}
