// src/modules/project/project.routes.ts
import { Router } from "express";
import { ProjectController } from "./project.controller";
import { authMiddleware } from "../../middleware/authMiddleware";
import taskRoutes from "../task/task.routes";

const router = Router();

// All project routes require authentication
router.use(authMiddleware);

// Create a project
router.post("/", ProjectController.createProject); // POST /projects

// Get project summary
router.get("/:projectId/summary", ProjectController.getProjectSummary);

// Add a member
router.post("/:projectId/members", ProjectController.addMember); // POST /projects/:projectId/members

// Remove a member
router.delete("/:projectId/members/:userId", ProjectController.removeMember); // DELETE /projects/:projectId/members/:userId

// Get all members of a project
router.get("/:projectId/members", ProjectController.getProjectMembers); // GET /projects/:projectId/members

// Mount task routes under /:projectId/tasks
router.use("/:projectId/tasks", taskRoutes);

export default router;
