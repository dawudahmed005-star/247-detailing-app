const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function bookingCode() {
  let s = "";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  for (const b of bytes) s += ALPHA[b % ALPHA.length];
  return `247-${s}`;
}
