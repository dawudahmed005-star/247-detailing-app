// Extras that a package already covers, so they can't be added (and paid for) twice.
const INCLUDED: Record<string, string[]> = {
  "full-valet": ["seat shampoo and extraction", "leather clean and condition"],
  "deep-clean-valet": ["seat shampoo and extraction", "carpet shampoo and extraction", "leather clean and condition", "clay bar decontamination", "heavily soiled interior"],
  "pre-sale-valet": ["seat shampoo and extraction", "carpet shampoo and extraction", "pet hair removal"],
  "new-car-protection": ["clay bar decontamination", "glass coating"],
  enhancement: ["clay bar decontamination"],
  "paint-correction": ["clay bar decontamination"],
  "ceramic-coating": ["clay bar decontamination", "glass coating"],
};
// Extras that make no sense with a package (a wax on top of a coating).
const NOT_NEEDED: Record<string, string[]> = {
  "new-car-protection": ["hand wax upgrade"],
  "ceramic-coating": ["hand wax upgrade"],
};

export type ExtraStatus = "included" | "not_needed" | null;

export function extraStatus(packageSlug: string | undefined, extraName: string): ExtraStatus {
  if (!packageSlug) return null;
  const n = extraName.trim().toLowerCase();
  if (INCLUDED[packageSlug]?.includes(n)) return "included";
  if (NOT_NEEDED[packageSlug]?.includes(n)) return "not_needed";
  return null;
}
