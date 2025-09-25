// src/middleware/validate.ts
import { Request, Response, NextFunction } from "express";
import Joi from "joi";
import { AppError } from "../utils/appError";

export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true, // 👈 remove fields not in schema
    });

    if (error) {
      const message = error.details.map((d) => d.message).join(", ");
      return next(new AppError(message, 400));
    }

    req.body = value; // 👈 overwrite with sanitized version
    next();
  };
};
