export const ERROR_CODES = {
  SHEETS_UNAVAILABLE: 'SHEETS_UNAVAILABLE',
  INVALID_ENV: 'INVALID_ENV',
  STARTUP_FAILED: 'STARTUP_FAILED',
  UNEXPECTED_ERROR: 'UNEXPECTED_ERROR',
} as const;

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }

  static badRequest(message: string) {
    return new ApiError(400, message);
  }

  static unauthorized(message: string) {
    return new ApiError(401, message);
  }

  static internal(message: string) {
    return new ApiError(500, message);
  }

  static unavailable(message: string) {
    return new ApiError(503, message);
  }
}
