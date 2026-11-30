// Talking to your own server: one small helper, one error type, one retry rule.

// An error that also carries the HTTP status, so the retry rule can look at it
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const SERVER_DOWN = "Can't reach the server. Is it running?";

// Pull "message" out of an unknown reply, if there is one
function messageFrom(data: unknown): string | undefined {
  if (typeof data === "object" && data !== null && "message" in data) {
    const { message } = data as { message: unknown };
    if (typeof message === "string") return message;
  }
  return undefined;
}

// Ask the server for JSON. "signal" lets TanStack Query cancel the request.
// <T> says what shape the caller expects back.
export async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { signal });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") throw err; // cancelled on purpose
    throw new ApiError(SERVER_DOWN, 503);
  }
  const data: unknown = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(messageFrom(data) ?? SERVER_DOWN, res.status);
  return data as T;
}

// Retry only problems that may pass (server or network), at most twice.
// A wrong city (404) will not fix itself, so it is not retried.
export function shouldRetry(failureCount: number, error: Error): boolean {
  return error instanceof ApiError && error.status >= 500 && failureCount < 2;
}
