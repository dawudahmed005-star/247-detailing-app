"use client";
import { usePathname } from "next/navigation";

/** Hides its children on the given paths (e.g. the booking page has its own bottom bar). */
export function HideOn({ paths, children }: { paths: string[]; children: React.ReactNode }) {
  const p = usePathname();
  return paths.some((x) => p === x || p.startsWith(x + "/")) ? null : <>{children}</>;
}
