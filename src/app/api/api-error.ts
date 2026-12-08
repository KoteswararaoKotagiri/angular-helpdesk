import { HttpErrorResponse } from '@angular/common/http';

export interface ApiError {
  status: number;
  message: string;
  details?: unknown;
}

// The API sends every error as "problem details": { title, status, detail, errors? }.
//   detail - the message written for the user, e.g. "Ticket not found."
//   errors - validation messages per field, e.g. { Password: ["Password must be ..."] }
interface ProblemDetails {
  title?: string;
  detail?: string;
  errors?: Record<string, string[]>;
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return { status: 0, message: 'Cannot reach the server. Please check your connection and try again.', details: error };
    }

    const body = (error.error && typeof error.error === 'object' ? error.error : null) as ProblemDetails | null;
    const firstValidationMessage = body?.errors ? Object.values(body.errors)[0]?.[0] : undefined;
    const message = body?.detail ?? firstValidationMessage ?? defaultMessage(error.status);

    return { status: error.status, message, details: body?.errors ?? body };
  }

  // Already converted by an API service: pass it through unchanged.
  if (isApiError(error)) {
    return error;
  }

  return { status: 500, message: 'Something went wrong. Please try again.', details: error };
}

function isApiError(error: unknown): error is ApiError {
  const candidate = error as ApiError | null;
  return typeof candidate?.status === 'number' && typeof candidate?.message === 'string';
}

function defaultMessage(status: number): string {
  switch (status) {
    case 401:
      return 'Your session has expired. Please sign in again.';
    case 403:
      return 'You do not have permission to do this.';
    case 404:
      return 'This item could not be found.';
    case 413:
      return 'The file is too large.';
    case 429:
      return 'Too many attempts. Please wait a minute and try again.';
    case 500:
      return 'The server had a problem. Please try again later.';
    default:
      return 'The request failed. Please try again.';
  }
}
