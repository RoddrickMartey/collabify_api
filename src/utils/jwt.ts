import jwt, { SignOptions } from "jsonwebtoken";
import { JWT_SECRET } from "../config/env";

export const signToken = (
  payload: object,
  expiresIn: string | number = "1d"
) => {
  const options: SignOptions = {
    expiresIn: expiresIn as SignOptions["expiresIn"],
  };
  return jwt.sign(payload, JWT_SECRET as string, options);
};

export const verifyToken = (token: string) =>
  jwt.verify(token, JWT_SECRET as string);
