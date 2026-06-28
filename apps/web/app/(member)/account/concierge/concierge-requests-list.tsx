import type { Database } from "@nyte/shared";

type ConciergeRequest = Database["public"]["Tables"]["concierge_requests"]["Row"];

const STATUS_TONE: Record<ConciergeRequest["status"], string> = {
  submitted: "text-nyte-muted",
  in_progress: "text-nyte-gold",
  fulfilled: "text-nyte-gold",
  declined: "text-red-400",
  canceled: "text-nyte-muted",
};

export function ConciergeRequestsList({ requests }: { requests: ConciergeRequest[] }) {
  return (
    <div>
      <h2 className="text-sm font-medium uppercase tracking-wider text-nyte-muted">
        Your requests
      </h2>

      {requests.length === 0 ? (
        <p className="mt-3 text-sm text-nyte-muted">No requests yet.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {requests.map((request) => (
            <li key={request.id} className="text-sm">
              <div className="flex items-center justify-between">
                <span className="capitalize text-nyte-offwhite">{request.category}</span>
                <span className={`text-xs capitalize ${STATUS_TONE[request.status]}`}>
                  {request.status.replace("_", " ")}
                </span>
              </div>
              {request.details && (
                <p className="mt-0.5 text-xs text-nyte-muted">{request.details}</p>
              )}
              <p className="mt-0.5 text-xs text-nyte-muted">
                {new Date(request.created_at).toLocaleDateString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
