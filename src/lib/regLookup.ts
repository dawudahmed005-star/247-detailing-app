// Number plate lookup through the DVSA MOT history API (free; register at documentation.history.mot.api.gov.uk).
// Set these four in Netlify > Site configuration > Environment variables; until then the reg box stays hidden:
//   DVSA_CLIENT_ID, DVSA_CLIENT_SECRET, DVSA_API_KEY, DVSA_TOKEN_URL (the full token URL from DVSA's email)
import { sizeForCar } from "./carSizes";

const BASE = "https://history.mot.api.gov.uk/v1/trade/vehicles/registration/";
const SCOPE = "https://tapi.dvsa.gov.uk/.default";

export const regLookupEnabled = () =>
  !!(process.env.DVSA_CLIENT_ID && process.env.DVSA_CLIENT_SECRET && process.env.DVSA_API_KEY && process.env.DVSA_TOKEN_URL);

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

export async function lookupReg(raw: string): Promise<RegResult> {
  if (!regLookupEnabled()) return { ok: false, reason: "off" };
  const reg = cleanReg(raw);
  if (!/^[A-Z0-9]{2,8}$/.test(reg)) return { ok: false, reason: "invalid" };
  const hit = cache.get(reg);
  if (hit && Date.now() - hit.at < 24 * 3600_000) return hit.r;
  try {
    const res = await fetch(BASE + encodeURIComponent(reg), {
      headers: { Authorization: `Bearer ${await accessToken()}`, "X-API-Key": process.env.DVSA_API_KEY!, Accept: "application/json" },
      cache: "no-store",
    });
    if (res.status === 404) return { ok: false, reason: "not_found" };
    if (res.status === 429) return { ok: false, reason: "busy" };
    if (!res.ok) return { ok: false, reason: "error" };
    const v = (await res.json()) as { make?: string; model?: string; primaryColour?: string };
    const make = titleCase(v.make ?? ""), model = (v.model ?? "").toUpperCase();
    const m = sizeForCar(make, model);
    const r: RegResult = { ok: true, reg, make, model: titleCase(model), colour: titleCase(v.primaryColour ?? ""), size: m?.size ?? null, why: m?.why ?? "" };
    cache.set(reg, { at: Date.now(), r });
    return r;
  } catch {
    return { ok: false, reason: "error" };
  }
}
