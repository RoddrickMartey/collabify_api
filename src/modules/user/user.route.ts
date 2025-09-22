// src/modules/user/user.routes.ts
import { Router } from "express";
import { UserController } from "./user.controller";
import { authMiddleware } from "../../middleware/authMiddleware"; // assumes you have this

const router = Router();

// Public routes
router.post("/signup", UserController.signup);
router.post("/login", UserController.login);

// Protected routes (user must be logged in)
router.use(authMiddleware);

// Profile routes
router.get("/me", UserController.getProfile);
router.put("/me", UserController.updateProfile);
router.patch("/me/avatar", UserController.updateAvatar); // 👈 missing before
router.patch("/me/password", UserController.updatePassword);
router.delete("/me", UserController.deleteProfile);
router.post("/logout", UserController.logout);
router.get("/search", UserController.getAllUserBySearch);

export default router;
