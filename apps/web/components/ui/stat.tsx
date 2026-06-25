export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <p className="font-display text-3xl text-nyte-offwhite sm:text-4xl">{value}</p>
      <p className="mt-1 text-sm text-nyte-muted">{label}</p>
    </div>
  );
}
