class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

class ValidationError extends AppError {
  constructor(message) {
    super(400, "VALIDATION_ERROR", message);
  }
}

class UnauthorizedError extends AppError {
  constructor(message = "Please log in") {
    super(401, "UNAUTHORIZED", message);
  }
}

class ForbiddenError extends AppError {
  constructor(message = "You are not allowed to do this") {
    super(403, "FORBIDDEN", message);
  }
}

class NotFoundError extends AppError {
  constructor(message) {
    super(404, "NOT_FOUND", message);
  }
}

class ConflictError extends AppError {
  constructor(message) {
    super(409, "CONFLICT", message);
  }
}

class InsufficientStockError extends AppError {
  constructor(productName, available) {
    super(409, "INSUFFICIENT_STOCK", `Only ${available} ${productName} in stock`);
  }
}

module.exports = {
  AppError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  InsufficientStockError,
};
