/** The calling API, as the browser sees it. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

export type Api = ReturnType<typeof createApi>;

export function createApi(base: string, token = "") {
  async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const response = await fetch(`${base}${path}`, {
      method,
      headers: {
        // The page's language, so that the API answers in it.
        "Accept-Language": globalThis.document?.documentElement.lang || "en",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
    const envelope = await response.json().catch(() => null);
    if (!response.ok || !envelope?.success) {
      throw new ApiError(
        response.status,
        envelope?.error?.code ?? "NETWORK",
        envelope?.message ?? `Request failed: ${response.status}`,
        envelope?.error?.details,
      );
    }
    return envelope.data as T;
  }
  return {
    token,
    request,
    get: <T>(path: string) => request<T>("GET", path),
    post: <T = void>(path: string, body: unknown = {}) => request<T>("POST", path, body),
    put: <T = void>(path: string, body: unknown = {}) => request<T>("PUT", path, body),
    remove: <T = void>(path: string) => request<T>("DELETE", path),
  };
}
