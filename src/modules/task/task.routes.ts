// src/modules/task/task.routes.ts
import { Router } from "express";
import { TaskController } from "./task.controller";
import { authMiddleware } from "../../middleware/authMiddleware";
import commentRoutes from "../comment/comment.routes";

const router = Router({ mergeParams: true });
// mergeParams → lets us access projectId from parent route

// All routes require authentication
router.use(authMiddleware);

// Create a new task (only manager/owner can do this)
router.post("/", TaskController.createTask);

// Reassign task (only manager/owner)
router.put("/:taskId/reassign", TaskController.reassignTask);

// Update task status (assignee OR manager/owner)
router.put("/:taskId/status", TaskController.updateTaskStatus);

// Delete a task (only manager/owner)
router.delete("/:taskId", TaskController.deleteTask);

// Get all tasks for the project (any member)
router.get("/", TaskController.getProjectTasks);

/**
 * Nested Comment routes (with mergeParams support)
 * e.g. /tasks/:taskId/comments
 */
router.use("/:taskId/comments", commentRoutes);

export default router;
