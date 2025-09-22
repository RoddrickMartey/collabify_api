// src/middleware/adminMiddleware.ts
import { Request, Response, NextFunction } from "express";
import { ROLE } from "../modules/user/user.schema"; // ✅ use mongoose ROLE
import { AppError } from "../utils/appError";

/**
 * Middleware to restrict access to admin users only
 */
export const adminMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    if (req.user.role !== ROLE.ADMIN) {
      throw new AppError("Access denied", 403);
    }
    next();
  } catch (error) {
    next(error);
  }
};
