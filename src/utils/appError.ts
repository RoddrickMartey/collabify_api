// src/utils/appError.ts
export class AppError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;

    // Set the prototype explicitly (TypeScript quirk)
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
