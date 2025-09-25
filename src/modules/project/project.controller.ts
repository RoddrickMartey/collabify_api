// src/modules/project/project.controller.ts
import { Request, Response, NextFunction } from "express";
import { ProjectService } from "./project.service";
import { MEMBER_ROLE } from "../projectMember/projectMember.schema";

export class ProjectController {
  /**
   * Get project summary: name, description, owner, counts of members & tasks
   */
  static async getProjectSummary(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { projectId } = req.params;
      const summary = await ProjectService.getProjectSummary(projectId);

      res.json(summary);
    } catch (err) {
      next(err);
    }
  }

  /**
   * Create a project (the creator becomes owner + manager)
   */
  static async createProject(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, description } = req.body;
      const ownerId = req.user!.id; // from auth middleware

      const project = await ProjectService.createProject(
        name,
        ownerId,
        description
      );

      res.status(201).json(project);
    } catch (err) {
      next(err);
    }
  }

  /**
   * Add a member (only managers/owner can do this)
   */
  static async addMember(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, role } = req.body;
      const { projectId } = req.params;
      const currentUserId = req.user!.id;

      const member = await ProjectService.addMember(
        projectId,
        currentUserId,
        userId,
        role || MEMBER_ROLE.MEMBER
      );

      res.status(201).json(member);
    } catch (err) {
      next(err);
    }
  }

  /**
   * Remove a member (not the owner, only managers/owner can do this)
   */
  static async removeMember(req: Request, res: Response, next: NextFunction) {
    try {
      const { projectId, userId } = req.params;
      const currentUserId = req.user!.id;

      const result = await ProjectService.removeMember(
        projectId,
        currentUserId,
        userId
      );

      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * Get all members of a project
   */
  static async getProjectMembers(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { projectId } = req.params;
      const members = await ProjectService.getProjectMembers(projectId);

      res.json(members);
    } catch (err) {
      next(err);
    }
  }

  /**
   * Delete a project (only the owner can do this)
   */
  static async deleteProject(req: Request, res: Response, next: NextFunction) {
    try {
      const { projectId } = req.params;
      const currentUserId = req.user!.id;

      const result = await ProjectService.deleteProject(
        projectId,
        currentUserId
      );

      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * Update project details (only managers/owner can do this)
   */
  static async updateProject(req: Request, res: Response, next: NextFunction) {
    try {
      const { projectId } = req.params;
      const { name, description } = req.body;
      const currentUserId = req.user!.id;
      const updatedProject = await ProjectService.updateProject(
        projectId,
        currentUserId,
        { name, description }
      );
      res.json(updatedProject);
    } catch (err) {
      next(err);
    }
  }
}
