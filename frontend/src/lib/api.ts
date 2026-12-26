/** Talks to the PhylloVex backend. The website passes "/api" on to it, so browsers only ever see one address. */
export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}
export async function api<T = unknown>(path: string, { method, body }: { method?: string; body?: unknown } = {}): Promise<T> {
  const form = body instanceof FormData;
  const send = () => fetch(`/api${path}`, { method: method ?? (body === undefined ? "GET" : "POST"), body: form ? body : body === undefined ? undefined : JSON.stringify(body), headers: form || body === undefined ? undefined : { "content-type": "application/json" } });
  // Reading is safe to try again after a hiccup. Saving is not, because it could happen twice.
  const reading = (method ?? (body === undefined ? "GET" : "POST")) === "GET";
  let r: Response;
  try {
    r = await send().catch((e) => { if (!reading) throw e; return send(); });
    if (reading && r.status >= 500) r = await send();
  } catch {
    throw new ApiError("We can’t reach PhylloVex. Check your internet and try again.", 0);
  }
  const data = await r.json().catch(() => null);
  if (!r.ok) throw new ApiError(data?.error ?? "PhylloVex isn’t answering right now. Please try again soon.", data?.error ? r.status : 0);
  return data as T;
}
export const messageOf = (e: unknown) => (e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
