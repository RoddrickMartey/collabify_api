// src/modules/task/task.routes.ts
import { Router } from "express";
import { TaskController } from "./task.controller";
import { authMiddleware } from "../../middleware/authMiddleware";
import { validate } from "../../middleware/validate";
import commentRoutes from "../comment/comment.routes";
import { TaskValidation } from "./task.validate";
import { createRateLimiter } from "../../middleware/rateLimiter";

const createTaskLimiter = createRateLimiter(
  20,
  60 * 1000,
  "Too many task creation attempts, please try again later."
);

const updateTaskLimiter = createRateLimiter(
  30,
  60 * 1000,
  "Too many task update attempts, please try again later."
);

const deleteTaskLimiter = createRateLimiter(
  10,
  60 * 1000,
  "Too many task deletion attempts, please try again later."
);
const reassignTaskLimiter = createRateLimiter(
  15,
  60 * 1000,
  "Too many task reassignment attempts, please try again later."
);

const updateStatusLimiter = createRateLimiter(
  20,
  60 * 1000,
  "Too many status update attempts, please try again later."
);

const fetchTasksLimiter = createRateLimiter(
  60,
  60 * 1000,
  "Too many requests to fetch tasks, please try again later."
);

const router = Router({ mergeParams: true });

// All routes below this middleware require authentication
router.use(authMiddleware);

// Create task
router.post(
  "/",
  createTaskLimiter,
  validate(TaskValidation.create),
  TaskController.createTask
);

// Get all tasks (no validation needed since no body)
router.get("/", fetchTasksLimiter, TaskController.getProjectTasks);

// Get single task
router.get("/:taskId", fetchTasksLimiter, TaskController.getTask);

// Reassign
router.put(
  "/:taskId/reassign",
  reassignTaskLimiter,
  validate(TaskValidation.reassign),
  TaskController.reassignTask
);

// Update task (title, description, dueDate, )
router.put(
  "/:taskId",
  updateTaskLimiter,
  validate(TaskValidation.update),
  TaskController.updateTaskDetails
);

// Update status
router.put(
  "/:taskId/status",
  updateStatusLimiter,
  validate(TaskValidation.updateStatus),
  TaskController.updateTaskStatus
);

// Delete task (no body, so can skip validate or pass TaskValidation.delete)
router.delete("/:taskId", deleteTaskLimiter, TaskController.deleteTask);

// Nested comments
router.use("/:taskId/comments", commentRoutes);

export default router;
