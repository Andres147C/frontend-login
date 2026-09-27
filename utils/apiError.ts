export type ErrorType =
  | "AUTH_ERROR"
  | "VALIDATION_ERROR"
  | "NETWORK_ERROR"
  | "SERVER_ERROR"
  | "UNKNOWN_ERROR";

export class ApiError extends Error {
  type: ErrorType;
  status: number;

  constructor(message: string, type: ErrorType, status: number = 500) {
    super(message);
    this.name = "ApiError";
    this.type = type;
    this.status = status;
  }
}
