import type { ErrorCode, ValidationIssue } from "../../shared/api";

/**
 * Errors that are safe to show to API clients. Anything else that is thrown
 * becomes a generic 500 INTERNAL_ERROR, with the real cause only in the logs.
 */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details?: ValidationIssue[];

  constructor(
    code: ErrorCode,
    message: string,
    status: number,
    options?: { details?: ValidationIssue[]; cause?: unknown },
  ) {
    super(message, { cause: options?.cause });
    this.name = new.target.name;
    this.code = code;
    this.status = status;
    this.details = options?.details;
  }
}

export class BadRequestError extends AppError {
  constructor(message = "The request could not be processed.", cause?: unknown) {
    super("BAD_REQUEST", message, 400, { cause });
  }
}

export class ValidationError extends AppError {
  constructor(details: ValidationIssue[], message = "Some fields are missing or invalid.") {
    super("VALIDATION_ERROR", message, 422, { details });
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Authentication is required.") {
    super("UNAUTHORIZED", message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "You do not have access to this resource.") {
    super("FORBIDDEN", message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "The requested resource was not found.") {
    super("NOT_FOUND", message, 404);
  }
}

export class MethodNotAllowedError extends AppError {
  constructor(readonly allowed: string[]) {
    super("METHOD_NOT_ALLOWED", `This endpoint only supports: ${allowed.join(", ")}.`, 405);
  }
}

export class ConflictError extends AppError {
  constructor(message = "The request conflicts with the current state.", cause?: unknown) {
    super("CONFLICT", message, 409, { cause });
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message = "The service is temporarily unavailable.", cause?: unknown) {
    super("SERVICE_UNAVAILABLE", message, 503, { cause });
  }
}

/** PostgreSQL error codes we translate into client-facing errors. */
const PG = {
  uniqueViolation: "23505",
  foreignKeyViolation: "23503",
  restrictViolation: "23001",
  checkViolation: "23514",
  exclusionViolation: "23P01",
  connectionFailure: "08006",
  connectionRefused: "ECONNREFUSED",
} as const;

function pgCode(error: unknown): string | undefined {
  // Drizzle wraps driver errors; the Postgres error is on `cause`.
  for (let current = error, depth = 0; current && depth < 4; depth++) {
    const code = (current as { code?: unknown }).code;
    if (typeof code === "string") return code;
    current = (current as { cause?: unknown }).cause;
  }
  return undefined;
}

/** Normalise anything thrown into an AppError. Unknown errors become 500s. */
export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;

  switch (pgCode(error)) {
    case PG.uniqueViolation:
      return new ConflictError("A record with these details already exists.", error);
    case PG.exclusionViolation:
      return new ConflictError("This dress is already reserved for some of those dates.", error);
    case PG.restrictViolation:
      return new ConflictError("This record is still in use and can't be removed.", error);
    case PG.foreignKeyViolation:
      return new BadRequestError("A referenced record does not exist.", error);
    case PG.checkViolation:
      return new BadRequestError("Some values are outside the allowed range.", error);
    case PG.connectionFailure:
    case PG.connectionRefused:
      return new ServiceUnavailableError("The database is unavailable. Please try again shortly.", error);
  }

  return new AppError("INTERNAL_ERROR", "Something went wrong on our side.", 500, { cause: error });
}
