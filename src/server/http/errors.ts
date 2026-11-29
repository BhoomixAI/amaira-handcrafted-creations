export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function badRequest(message: string, code = "BAD_REQUEST"): AppError {
  return new AppError(400, code, message);
}

export function validationError(message: string): AppError {
  return new AppError(400, "VALIDATION_ERROR", message);
}

export function unauthorized(message = "Please sign in"): AppError {
  return new AppError(401, "UNAUTHORIZED", message);
}

export function forbidden(message = "You do not have access to this resource"): AppError {
  return new AppError(403, "FORBIDDEN", message);
}

export function notFound(message = "Resource not found"): AppError {
  return new AppError(404, "NOT_FOUND", message);
}

export function conflict(message: string, code = "CONFLICT"): AppError {
  return new AppError(409, code, message);
}

export function tooManyRequests(message = "Too many requests. Please try again later"): AppError {
  return new AppError(429, "RATE_LIMITED", message);
}

export function internalError(message = "Something went wrong"): AppError {
  return new AppError(500, "INTERNAL_ERROR", message);
}
