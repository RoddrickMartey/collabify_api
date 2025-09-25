// src/middleware/rateLimiter.ts
import rateLimit from "express-rate-limit";

export const createRateLimiter = (
  limit: number,
  windowMs: number,
  message?: string
) => {
  return rateLimit({
    windowMs,
    limit,
    message: { message: message || "Too many requests, slow down." },
    standardHeaders: true, // send X-RateLimit-* headers
    legacyHeaders: false,
  });
};
