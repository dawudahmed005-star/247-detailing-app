export const TZ = "Europe/London";

function offsetMinutes(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"), get("second"));
  return Math.round((asUtc - date.getTime()) / 60000);
}

/** A wall-clock time in London as a Date. dateStr = YYYY-MM-DD */
export function londonTime(dateStr: string, hour: number, minute = 0): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  const guess = new Date(Date.UTC(y, m - 1, d, hour, minute));
  const off = offsetMinutes(guess);
  const res = new Date(guess.getTime() - off * 60000);
  const off2 = offsetMinutes(res);
  return off2 === off ? res : new Date(guess.getTime() - off2 * 60000);
}

export function londonDateStr(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

export function londonHour(date: Date): number {
  return Number(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", hour12: false }).format(date)) % 24;
}

export function londonWeekday(date: Date): number {
  const w = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short" }).format(date);
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(w);
}

export function addDays(dateStr: string, n: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

export const fmt = {
  time: (d: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(d),
  day: (d: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" }).format(d),
  long: (d: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(d),
  date: (d: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "numeric", month: "short", year: "numeric" }).format(d),
};

/** Congestion Charge hours: 07:00–18:00 weekdays, 12:00–18:00 weekends (TfL). */
export function inChargingHours(start: Date, end: Date): boolean {
  for (let t = start.getTime(); t < end.getTime(); t += 30 * 60000) {
    const d = new Date(t);
    const h = londonHour(d);
    const wd = londonWeekday(d);
    const weekend = wd === 0 || wd === 6;
    if ((!weekend && h >= 7 && h < 18) || (weekend && h >= 12 && h < 18)) return true;
  }
  return false;
}
