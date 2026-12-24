import { ApiError, ERROR_CODES } from './ApiError.ts';

export class InvalidEnvError extends ApiError {
  constructor(readonly variables: string[]) {
    super(500, ERROR_CODES.INVALID_ENV);
  }
}
