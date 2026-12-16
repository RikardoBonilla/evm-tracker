import { API_URL } from '../config/api-url';

/** Long enough for a slow phone network, short enough not to leave the screen spinning. */
const REQUEST_TIMEOUT_MS = 10_000;
const HTTP_NO_CONTENT = 204;
/** Status used when the request never got an answer (network down, wrong URL, timeout). */
export const NO_RESPONSE_STATUS = 0;

export const NO_RESPONSE_MESSAGE =
  'Cannot reach the server. Check that projects-service is running and EXPO_PUBLIC_API_URL is correct.';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** The API sends { message } as text, or as a list of validation messages. */
export function errorMessage(body: unknown, status: number): string {
  const message = (body as { message?: unknown } | null)?.message;
  if (Array.isArray(message)) {
    return message.join('\n');
  }
  return typeof message === 'string' ? message : `Request failed with status ${status}`;
}

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';

async function send(method: Method, path: string, body?: unknown): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(`${API_URL}${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(NO_RESPONSE_STATUS, NO_RESPONSE_MESSAGE);
  } finally {
    clearTimeout(timeout);
  }
}

/** The single place that talks HTTP: every failure becomes an ApiError with a readable message. */
export async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const response = await send(method, path, body);
  if (response.status === HTTP_NO_CONTENT) {
    return undefined as T;
  }
  const json: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(response.status, errorMessage(json, response.status));
  }
  return json as T;
}
