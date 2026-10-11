/**
 * Retries once on an actual network failure (fetch throwing, e.g. flaky
 * wifi) — never on a clean server response, since a 400 "expired"/"used"
 * answer retrying with the same body would just fail again identically.
 */
export async function postWithRetry(url: string, body: unknown) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return res;
    } catch (err) {
      if (attempt === 1) throw err;
    }
  }
  throw new Error("unreachable");
}
