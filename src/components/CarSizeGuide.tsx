import { VEHICLE_TYPES } from "@/lib/pricing";

/** The four car sizes, with what counts as each and plenty of example cars. */
export function CarSizeGuide() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {VEHICLE_TYPES.map((v) => (
        <div key={v.id} className="card p-5 flex flex-col gap-2">
          <h3 className="display text-xl">{v.label}</h3>
          <p className="text-sm text-chrome">{v.kinds}</p>
          <p className="text-xs text-muted leading-relaxed">{v.examples}.</p>
        </div>
      ))}
    </div>
  );
}
