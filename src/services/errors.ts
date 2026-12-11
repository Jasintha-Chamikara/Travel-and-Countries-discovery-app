import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import type { SerializedError } from '@reduxjs/toolkit';

const isFetchBaseQueryError = (error: unknown): error is FetchBaseQueryError =>
  typeof error === 'object' && error != null && 'status' in error;

const messageFromData = (data: unknown): string | undefined => {
  if (typeof data === 'object' && data != null && 'message' in data) {
    const message = (data as { message: unknown }).message;
    return typeof message === 'string' ? message : undefined;
  }
  return undefined;
};

/**
 * Turns any RTK Query / thunk error into a short, user-facing message.
 */
export function getErrorMessage(
  error: FetchBaseQueryError | SerializedError | unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (error == null) {
    return fallback;
  }
  if (isFetchBaseQueryError(error)) {
    switch (error.status) {
      case 'FETCH_ERROR':
        return 'No internet connection. Check your network and try again.';
      case 'TIMEOUT_ERROR':
        return 'The request timed out. Please try again.';
      case 'PARSING_ERROR':
        return 'The server sent an unexpected response.';
      case 'CUSTOM_ERROR':
        return error.error || fallback;
      default:
        return messageFromData(error.data) ?? fallback;
    }
  }
  if (typeof error === 'object' && 'message' in error) {
    const message = (error as SerializedError).message;
    if (message) {
      return message;
    }
  }
  return fallback;
}
