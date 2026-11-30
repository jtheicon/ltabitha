/**
 * API contract shared by the server and (later) the frontend.
 * Every /api response uses one of these two shapes.
 */

export type ErrorCode =
  | "BAD_REQUEST"
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "METHOD_NOT_ALLOWED"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "SERVICE_UNAVAILABLE"
  | "INTERNAL_ERROR";

export type Pagination = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type ResponseMeta = {
  requestId: string;
  pagination?: Pagination;
};

export type ValidationIssue = {
  /** Where the problem is, e.g. "query.pageSize" or "body.email". */
  path: string;
  message: string;
};

export type ApiSuccess<T> = {
  success: true;
  data: T;
  meta: ResponseMeta;
};

export type ApiFailure = {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
    details?: ValidationIssue[];
  };
  meta: ResponseMeta;
};

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;
