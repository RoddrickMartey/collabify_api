// src/modules/user/user.routes.ts
import { Router } from "express";
import { UserController } from "./user.controller";
import { authMiddleware } from "../../middleware/authMiddleware";
import { UserValidation } from "./user.validate";
import { validate } from "../../middleware/validate";
import { createRateLimiter } from "../../middleware/rateLimiter";

const loginLimiter = createRateLimiter(
  5,
  2 * 60 * 1000,
  "Too many login attempts, please try again later."
);

const signupLimiter = createRateLimiter(
  5,
  2 * 60 * 1000,
  "Too many sign up attempts, please try again later."
);

const updateUserLimiter = createRateLimiter(
  10,
  60 * 1000,
  "Too many update attempts, please try again later."
);

const updatePasswordLimiter = createRateLimiter(
  5,
  15 * 60 * 1000,
  "Too many password update attempts, please try again later."
);

const searchUserLimiter = createRateLimiter(
  20,
  60 * 1000,
  "Too many search requests, please try again later."
);

const router = Router();

// Public routes
router.post(
  "/signup",
  signupLimiter,
  validate(UserValidation.signup),
  UserController.signup
);
router.post(
  "/login",
  loginLimiter,
  validate(UserValidation.login),
  UserController.login
);
router.post("/logout", UserController.logout);

// Protected routes (user must be logged in)
router.use(authMiddleware);

// Profile routes
router.get("/valid-token", (req, res) => {
  res.status(200).json({ valid: true });
});
router.get("/me", UserController.getProfile);
router.put(
  "/me",
  updateUserLimiter,
  validate(UserValidation.updateProfile),
  UserController.updateProfile
);
router.patch(
  "/me/avatar",

  validate(UserValidation.updateAvatar),
  UserController.updateAvatar
);
router.patch(
  "/me/password",
  updatePasswordLimiter,
  validate(UserValidation.updatePassword),
  UserController.updatePassword
);
router.delete("/me", UserController.deleteProfile);
router.get("/search", searchUserLimiter, UserController.getAllUserBySearch);

export default router;
