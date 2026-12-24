export const ERROR_CODES = {
  SHEETS_UNAVAILABLE: 'SHEETS_UNAVAILABLE',
  INVALID_ENV: 'INVALID_ENV',
  STARTUP_FAILED: 'STARTUP_FAILED',
  UNEXPECTED_ERROR: 'UNEXPECTED_ERROR',
} as const;

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string, cause?: unknown) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = 'ApiError';
    this.status = status;
  }

  static badRequest(message: string, cause?: unknown) {
    return new ApiError(400, message, cause);
  }

  static unauthorized(message: string, cause?: unknown) {
    return new ApiError(401, message, cause);
  }

  static internal(message: string, cause?: unknown) {
    return new ApiError(500, message, cause);
  }

  static unavailable(message: string, cause?: unknown) {
    return new ApiError(503, message, cause);
  }
}
