/**
 * Error hierarchy for UltraDemon SDK
 */

export class UltrademonError extends Error {
  public readonly statusCode?: number;
  public readonly responseBody?: unknown;

  constructor(message: string, statusCode?: number, responseBody?: unknown) {
    super(statusCode ? `[HTTP ${statusCode}] ${message}` : message);
    this.name = 'UltrademonError';
    this.statusCode = statusCode;
    this.responseBody = responseBody;
  }
}

export class AuthenticationError extends UltrademonError {
  constructor(message: string, statusCode: number = 401, responseBody?: unknown) {
    super(message, statusCode, responseBody);
    this.name = 'AuthenticationError';
  }
}

export class RateLimitError extends UltrademonError {
  constructor(message: string, statusCode: number = 429, responseBody?: unknown) {
    super(message, statusCode, responseBody);
    this.name = 'RateLimitError';
  }
}

export class NotFoundError extends UltrademonError {
  constructor(message: string, statusCode: number = 404, responseBody?: unknown) {
    super(message, statusCode, responseBody);
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends UltrademonError {
  constructor(message: string, statusCode: number = 400, responseBody?: unknown) {
    super(message, statusCode, responseBody);
    this.name = 'ValidationError';
  }
}

export class APIError extends UltrademonError {
  constructor(message: string, statusCode: number = 500, responseBody?: unknown) {
    super(message, statusCode, responseBody);
    this.name = 'APIError';
  }
}
