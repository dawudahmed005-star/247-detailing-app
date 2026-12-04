// The 247 logo: "24" in white and "7" in gold, from Kanit Extra Bold Italic outlines (no font needed).
const P2 = "M-36 0 -16 -96Q23 -146 69.5 -186.5Q116 -227 173 -270Q219 -304 248 -327Q277 -350 293 -369.5Q309 -389 314 -412Q316 -422 316 -427Q316 -449 299.5 -460Q283 -471 246 -471Q203 -471 159 -461Q115 -451 76 -435L114 -616Q160 -633 220 -643.5Q280 -654 341 -654Q439 -654 492.5 -609Q546 -564 546 -491Q546 -480 544.5 -468.5Q543 -457 541 -445Q532 -402 515.5 -370.5Q499 -339 472 -312.5Q445 -286 404 -255Q373 -233 341 -209Q309 -185 290 -164H486L452 0Z";
const P4 = "M755 0 779 -114H496L525 -252L921 -644H1106L1031 -287H1087L1050 -114H994L970 0ZM738 -278H853L881 -412Z";
const P7 = "M1071 0 1376 -480H1138L1172 -644H1653L1628 -523L1295 0Z";

export function Logo({ width = 120, light = "#F6F4EF", accent = "#C9A24A", title = "247 Detailing" }: { width?: number | string; light?: string; accent?: string; title?: string | null }) {
  return (
    <svg viewBox="-40 -664 1700 674" width={width} style={{ display: "block", height: "auto" }} role={title ? "img" : undefined} aria-label={title ?? undefined} aria-hidden={title ? undefined : true}>
      <path d={P2} fill={light} />
      <path d={P4} fill={light} />
      <path d={P7} fill={accent} />
    </svg>
  );
}
