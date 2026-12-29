export class ApiError extends Error {
  constructor(message, status = 400, code = 'BAD_REQUEST', details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    if (details !== undefined) this.details = details;
  }
}

export const httpError = (message, status = 400, code = 'BAD_REQUEST') =>
  new ApiError(message, status, code);

export const validationError = (message, details) =>
  new ApiError(message, 400, 'VALIDATION_ERROR', details);

export const notFound = (message = 'Resource not found.') =>
  new ApiError(message, 404, 'NOT_FOUND');

export const unauthorized = (message = 'Authentication required.') =>
  new ApiError(message, 401, 'UNAUTHORIZED');

export const forbidden = (message = 'Access denied.') =>
  new ApiError(message, 403, 'FORBIDDEN');

export const tooManyRequests = (message = 'Too many requests. Please try again shortly.') =>
  new ApiError(message, 429, 'RATE_LIMITED');

export const serviceUnavailable = (message, details) =>
  new ApiError(message, 503, 'PROVIDER_NOT_CONFIGURED', details);
