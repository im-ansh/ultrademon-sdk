/**
 * Error hierarchy for UltraDemon SDK
 */
export declare class UltrademonError extends Error {
    readonly statusCode?: number;
    readonly responseBody?: unknown;
    constructor(message: string, statusCode?: number, responseBody?: unknown);
}
export declare class AuthenticationError extends UltrademonError {
    constructor(message: string, statusCode?: number, responseBody?: unknown);
}
export declare class RateLimitError extends UltrademonError {
    constructor(message: string, statusCode?: number, responseBody?: unknown);
}
export declare class NotFoundError extends UltrademonError {
    constructor(message: string, statusCode?: number, responseBody?: unknown);
}
export declare class ValidationError extends UltrademonError {
    constructor(message: string, statusCode?: number, responseBody?: unknown);
}
export declare class APIError extends UltrademonError {
    constructor(message: string, statusCode?: number, responseBody?: unknown);
}
