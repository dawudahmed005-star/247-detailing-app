/** A short, professional note that prices are a guide and any change is agreed first. */
export function PriceNote({ className = "" }: { className?: string }) {
  return (
    <p className={`text-sm text-muted leading-relaxed ${className}`}>
      <span className="font-semibold text-chrome">Prices are a guide</span> for a car in typical condition. Heavy soiling, pet hair or extra work can change the final price, and we’ll always agree any change with you before we start.
    </p>
  );
}
