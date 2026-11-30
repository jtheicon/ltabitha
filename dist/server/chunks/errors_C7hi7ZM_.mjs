// src/server/lib/errors.ts
/**
* Errors that are safe to show to API clients. Anything else that is thrown
* becomes a generic 500 INTERNAL_ERROR, with the real cause only in the logs.
*/
var AppError = class extends Error {
	code;
	status;
	details;
	constructor(code, message, status, options) {
		super(message, { cause: options?.cause });
		this.name = new.target.name;
		this.code = code;
		this.status = status;
		this.details = options?.details;
	}
};
var BadRequestError = class extends AppError {
	constructor(message = "The request could not be processed.", cause) {
		super("BAD_REQUEST", message, 400, { cause });
	}
};
var ValidationError = class extends AppError {
	constructor(details, message = "Some fields are missing or invalid.") {
		super("VALIDATION_ERROR", message, 422, { details });
	}
};
var NotFoundError = class extends AppError {
	constructor(message = "The requested resource was not found.") {
		super("NOT_FOUND", message, 404);
	}
};
var MethodNotAllowedError = class extends AppError {
	allowed;
	constructor(allowed) {
		super("METHOD_NOT_ALLOWED", `This endpoint only supports: ${allowed.join(", ")}.`, 405);
		this.allowed = allowed;
	}
};
var ConflictError = class extends AppError {
	constructor(message = "The request conflicts with the current state.", cause) {
		super("CONFLICT", message, 409, { cause });
	}
};
var ServiceUnavailableError = class extends AppError {
	constructor(message = "The service is temporarily unavailable.", cause) {
		super("SERVICE_UNAVAILABLE", message, 503, { cause });
	}
};
/** PostgreSQL error codes we translate into client-facing errors. */
var PG = {
	uniqueViolation: "23505",
	foreignKeyViolation: "23503",
	restrictViolation: "23001",
	checkViolation: "23514",
	exclusionViolation: "23P01",
	connectionFailure: "08006",
	connectionRefused: "ECONNREFUSED"
};
function pgCode(error) {
	for (let current = error, depth = 0; current && depth < 4; depth++) {
		const code = current.code;
		if (typeof code === "string") return code;
		current = current.cause;
	}
}
/** Normalise anything thrown into an AppError. Unknown errors become 500s. */
function toAppError(error) {
	if (error instanceof AppError) return error;
	switch (pgCode(error)) {
		case PG.uniqueViolation: return new ConflictError("A record with these details already exists.", error);
		case PG.exclusionViolation: return new ConflictError("This dress is already reserved for some of those dates.", error);
		case PG.restrictViolation: return new ConflictError("This record is still in use and can't be removed.", error);
		case PG.foreignKeyViolation: return new BadRequestError("A referenced record does not exist.", error);
		case PG.checkViolation: return new BadRequestError("Some values are outside the allowed range.", error);
		case PG.connectionFailure:
		case PG.connectionRefused: return new ServiceUnavailableError("The database is unavailable. Please try again shortly.", error);
	}
	return new AppError("INTERNAL_ERROR", "Something went wrong on our side.", 500, { cause: error });
}
export { toAppError as a, ValidationError as i, NotFoundError as n, ServiceUnavailableError as r, MethodNotAllowedError as t };
