import { Request, Response, NextFunction } from "express";

interface CustomError extends Error {
  status?: number;
}

export const errorHandler = (
  err: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Log detailed error in dev
  if (process.env.NODE_ENV !== "production") {
    console.error("Error stack:", err.stack);
  }

  const status = err.status || 500;
  const message = err.message || "Server Error";

  res.status(status).json({ message });
};
