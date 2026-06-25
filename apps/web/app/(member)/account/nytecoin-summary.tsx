import type { Database } from "@nyte/shared";

type LedgerEntry = Database["public"]["Tables"]["nytecoin_ledger"]["Row"];

const TYPE_SIGN: Record<LedgerEntry["type"], string> = {
  earn: "+",
  redeem: "−",
  adjust: "±",
};

const TYPE_LABEL: Record<LedgerEntry["type"], string> = {
  earn: "Earned",
  redeem: "Redeemed",
  adjust: "Adjustment",
};

export function NytecoinSummary({ entries }: { entries: LedgerEntry[] }) {
  return (
    <div>
      <h2 className="text-sm font-medium uppercase tracking-wider text-nyte-muted">
        NYTECoin activity
      </h2>

      {entries.length === 0 ? (
        <p className="mt-3 text-sm text-nyte-muted">
          No NYTECoin yet — earn it through bookings, reservations, and events.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-center justify-between text-sm">
              <span className="text-nyte-offwhite">
                {TYPE_LABEL[entry.type]}
                <span className="ml-2 text-xs text-nyte-muted">
                  {new Date(entry.created_at).toLocaleDateString()}
                </span>
              </span>
              <span
                className={entry.type === "redeem" ? "text-red-400" : "text-nyte-gold"}
              >
                {TYPE_SIGN[entry.type]}
                {Math.abs(entry.amount).toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
