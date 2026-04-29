import type { ErrorResponse } from '../interfaces';

/**
 * Error class thrown by RQE SDK when an unexpected error occurs.
 * For API errors, use the `error` property of the response object instead.
 */
export class RQEError extends Error {
  override name = 'RQEError';

  constructor(
    message: string,
    public statusCode = 0,
    public details?: unknown,
  ) {
    super(message);
  }
}

/**
 * Build an `ErrorResponse` from a fetch failure (network, parse, etc.).
 */
export function networkError(message: string): ErrorResponse {
  return {
    name: 'network_error',
    statusCode: 0,
    message,
  };
}

/**
 * Build an `ErrorResponse` for an unparseable backend response.
 */
export function applicationError(statusCode: number, statusText: string): ErrorResponse {
  return {
    name: 'application_error',
    statusCode,
    message: statusText || `HTTP ${statusCode}`,
  };
}
