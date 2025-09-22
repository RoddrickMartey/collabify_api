// src/types/express.d.ts
import { ROLE } from "../generated/prisma";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: ROLE;
      };
    }
  }
}
