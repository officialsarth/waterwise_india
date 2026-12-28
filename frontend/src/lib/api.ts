export type FieldIssue = { field: string | null; message: string };

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(status: number, message: string, issues: FieldIssue[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = {};
    for (const issue of issues) {
      if (issue.field && !(issue.field in this.fieldErrors)) {
        this.fieldErrors[issue.field] = issue.message;
      }
    }
  }
}

type Options = { method?: "GET" | "POST" | "PUT" | "DELETE"; body?: unknown };

/** Calls the FastAPI backend through the same-origin /api rewrite. Cookies travel automatically. */
export async function apiFetch<T>(path: string, options: Options = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: options.method ?? "GET",
      headers: options.body === undefined ? undefined : { "Content-Type": "application/json" },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "Could not reach the server. Check your connection and try again.");
  }

  if (response.status === 204) return undefined as T;

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const body = (payload ?? {}) as { detail?: unknown; errors?: FieldIssue[] };
    const message =
      typeof body.detail === "string" ? body.detail : "Something went wrong. Try again.";
    throw new ApiError(response.status, message, Array.isArray(body.errors) ? body.errors : []);
  }
  return payload as T;
}
