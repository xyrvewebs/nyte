/**
 * Races a promise against a timeout, resolving to `fallback` if it doesn't
 * settle in time — for public/non-critical data a page uses only to
 * personalize its render (session state, supplementary content), which must
 * never block on a slow or unreachable backend. Never use this to bound an
 * authorization check that has to wait for the real answer.
 */
export async function withTimeout<T>(promise: PromiseLike<T>, ms: number, fallback: T): Promise<T> {
  try {
    return await Promise.race([
      promise,
      new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms)),
    ]);
  } catch {
    return fallback;
  }
}
