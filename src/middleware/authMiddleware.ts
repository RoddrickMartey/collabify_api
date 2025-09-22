import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";

// export const authMiddleware1 = (roles: string[] = []) => {
//   return (req: Request, res: Response, next: NextFunction) => {
//     const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
//     if (!token) return res.status(401).json({ message: "Unauthorized" });

//     console.log("auth");

//     try {
//       const decoded = verifyToken(token) as any;
//       if (roles.length && !roles.includes(decoded.role)) {
//         return res.status(403).json({ message: "Forbidden" });
//       }
//       req.user = decoded;
//       next();
//     } catch (err) {
//       return res.status(401).json({ message: "Invalid token" });
//     }
//   };
// };

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const roles: string[] = [];
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  try {
    const decoded = verifyToken(token) as any;
    if (roles.length && !roles.includes(decoded.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};
