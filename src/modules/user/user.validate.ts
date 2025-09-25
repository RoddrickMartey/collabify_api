// src/modules/user/user.validate.ts
import Joi from "joi";
import { ROLE, TITLE } from "./user.schema";

export class UserValidation {
  // Signup
  static signup = Joi.object({
    firstName: Joi.string().min(1).required(),
    surName: Joi.string().min(1).required(),
    otherNames: Joi.string().optional(),
    title: Joi.string()
      .valid(...Object.values(TITLE)) // ✅ restrict to enum values
      .optional(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string()
      .valid(...Object.values(ROLE)) // ✅ restrict to enum values
      .optional(),
    avatarBase64: Joi.string().optional(), // base64 string
  });

  // Login
  static login = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  });

  // Update profile
  static updateProfile = Joi.object({
    firstName: Joi.string().optional(),
    surName: Joi.string().optional(),
    otherNames: Joi.string().optional(),
    title: Joi.string()
      .valid(...Object.values(TITLE))
      .optional(),
    role: Joi.string()
      .valid(...Object.values(ROLE))
      .optional(),
  });

  // Update avatar
  static updateAvatar = Joi.object({
    avatarBase64: Joi.string().required(),
  });

  // Update password
  static updatePassword = Joi.object({
    oldPassword: Joi.string().required(),
    newPassword: Joi.string().min(6).required(),
  });
}
