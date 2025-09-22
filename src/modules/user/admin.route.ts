// src/modules/user/admin.routes.ts
import { Router } from "express";
import { AdminController } from "./admin.controller";
import { authMiddleware } from "../../middleware/authMiddleware"; // ensures the user is authenticated
import { adminMiddleware } from "../../middleware/adminMiddleware";

const router = Router();

// Apply auth middleware for all admin routes
router.use(authMiddleware);
router.use(adminMiddleware);

// Admin-only routes
router.get("/", AdminController.getAllUsers); // GET /admin/users
router.get("/user/search/:name", AdminController.getAllUserBySearch); // GET /admin/users/search/:name
router.get("/user/:id", AdminController.getUserById); // GET /admin/users/:id
router.put("/user/:id", AdminController.updateUser); // PUT /admin/users/:id
router.delete("/user/:id", AdminController.deleteUser); // DELETE /admin/users/:id

export default router;
