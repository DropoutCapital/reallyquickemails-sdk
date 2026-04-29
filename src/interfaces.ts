/**
 * Shared interfaces — error/response shapes used across all modules.
 */

/** Error returned by RQE API when a request fails. */
export interface ErrorResponse {
  /** Machine-readable error code (e.g. 'unauthorized', 'validation_error', 'not_found'). */
  name: string;
  /** HTTP status code (e.g. 401, 400, 404). */
  statusCode: number;
  /** Human-readable error message in English. */
  message: string;
}

/**
 * Generic response wrapper. Every SDK method returns this shape.
 *
 * - On success: `{ data: <result>, error: null, headers }`.
 * - On error:   `{ data: null, error: <ErrorResponse>, headers }`.
 *
 * Always check `error` before using `data` — `data` is null when there's an error.
 *
 * @example
 * ```ts
 * const { data, error } = await rqe.emails.send({ ... });
 * if (error) {
 *   console.error('Send failed:', error.message);
 *   return;
 * }
 * console.log('Sent! ID:', data.message_id);
 * ```
 */
export interface Response<T> {
  /** Successful response payload. `null` if request errored. */
  data: T | null;
  /** Error details. `null` if request succeeded. */
  error: ErrorResponse | null;
  /** Raw HTTP response headers (e.g. for inspecting `Idempotency-Replayed`). */
  headers: Record<string, string>;
}
