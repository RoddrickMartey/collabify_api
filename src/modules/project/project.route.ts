// src/modules/project/project.routes.ts
import { Router } from "express";
import { ProjectController } from "./project.controller";
import { authMiddleware } from "../../middleware/authMiddleware";
import { validate } from "../../middleware/validate";
import { ProjectValidation } from "./project.validate";
import taskRoutes from "../task/task.routes";
import { createRateLimiter } from "../../middleware/rateLimiter";

const createProject = createRateLimiter(10, 60 * 1000); // 10 requests per minute

const getProjectSummary = createRateLimiter(30, 60 * 1000); // 30 requests per minute
const addMember = createRateLimiter(20, 60 * 1000); // 20 requests per minute
const removeMember = createRateLimiter(20, 60 * 1000); // 20 requests per minute
const getProjectMembers = createRateLimiter(30, 60 * 1000); // 30 requests per minute

const router = Router();

// All project routes require authentication
router.use(authMiddleware);

// Create a project
router.post(
  "/",
  createProject,
  validate(ProjectValidation.createProject),
  ProjectController.createProject
);

// Update: POST /projects with rate limiting
router.post(
  "/",
  createProject,
  validate(ProjectValidation.createProject),
  ProjectController.updateProject
); // POST /projects

// Get project summary
router.get(
  "/:projectId/summary",
  getProjectSummary,
  ProjectController.getProjectSummary
);

// Add a member
router.post(
  "/:projectId/members",
  addMember,
  validate(ProjectValidation.addMember),
  ProjectController.addMember
); // POST /projects/:projectId/members

// Remove a member
router.delete(
  "/:projectId/members/:userId",
  removeMember,
  ProjectController.removeMember
); // DELETE /projects/:projectId/members/:userId

// Delete a project
router.delete("/:projectId", ProjectController.deleteProject); // DELETE /projects/:projectId

// Get all members of a project
router.get(
  "/:projectId/members",
  getProjectMembers,
  ProjectController.getProjectMembers
); // GET /projects/:projectId/members

// Mount task routes under /:projectId/tasks
router.use("/:projectId/tasks", taskRoutes);

export default router;
