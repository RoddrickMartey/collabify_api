// src/middleware/sanitize.ts
import { Request, Response, NextFunction } from "express";
import xss from "xss";

/**
 *
 * @param input - can be object, array, string, number, boolean, null, undefined
 * @returns
 */
const deepSanitize = (input: any): any => {
  if (Array.isArray(input)) {
    return input.map(deepSanitize);
  }
  if (input && typeof input === "object") {
    const sanitized: Record<string, any> = {};
    for (const key of Object.keys(input)) {
      sanitized[key] = deepSanitize(input[key]);
    }
    return sanitized;
  }
  if (typeof input === "string") {
    return xss(input); // sanitize string
  }
  return input; // numbers, booleans, null, undefined untouched
};

export const sanitizeMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    req.body = deepSanitize(req.body);
    req.query = deepSanitize(req.query);
    req.params = deepSanitize(req.params);

    // Optional: sanitize headers if you want
    // req.headers = deepSanitize(req.headers);

    next();
  } catch (err) {
    next(err);
  }
};
