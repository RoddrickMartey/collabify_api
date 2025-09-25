// src/modules/task/task.controller.ts
import { Request, Response, NextFunction } from "express";
import { TaskService } from "./task.service";
import { TASK_STATUS } from "./task.schema";
import { ProjectService } from "../project/project.service";
import { AppError } from "../../utils/appError";

export class TaskController {
  /**
   * Create a new task (only MANAGER or OWNER can do this).
   */
  static async createTask(req: Request, res: Response, next: NextFunction) {
    try {
      const { projectId } = req.params;
      const { title, description, dueDate, assigneeId } = req.body;
      const creatorId = req.user!.id; // from auth middleware

      if (!title) throw new AppError("Title is required", 400);

      const task = await TaskService.createTask(
        projectId,
        creatorId,
        title,
        description,
        dueDate,
        assigneeId
      );

      res.status(201).json(task);
    } catch (err) {
      next(err);
    }
  }

  /**
   * Reassign task (only MANAGER or OWNER can do this).
   */
  static async reassignTask(req: Request, res: Response, next: NextFunction) {
    try {
      const { taskId } = req.params;
      const { newAssigneeId } = req.body;
      const managerId = req.user!.id;

      if (!newAssigneeId) throw new AppError("New assigneeId is required", 400);

      const task = await TaskService.reassignTask(
        taskId,
        managerId,
        newAssigneeId
      );

      res.json(task);
    } catch (err) {
      next(err);
    }
  }

  /**
   * Update task status (assignee OR manager/owner).
   */
  static async updateTaskStatus(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { taskId } = req.params;
      const { status } = req.body;
      const userId = req.user!.id;

      if (!Object.values(TASK_STATUS).includes(status)) {
        throw new AppError("Invalid task status", 400);
      }

      const task = await TaskService.updateTaskStatus(taskId, userId, status);

      res.json(task);
    } catch (err) {
      next(err);
    }
  }

  /**
   * Delete task (only MANAGER or OWNER).
   */
  static async deleteTask(req: Request, res: Response, next: NextFunction) {
    try {
      const { taskId } = req.params;
      const userId = req.user!.id;

      const result = await TaskService.deleteTask(taskId, userId);

      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * Get all tasks for a project (any member).
   */
  static async getProjectTasks(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { projectId } = req.params;
      const userId = req.user!.id;

      // Ensure user is at least a member
      await ProjectService.ensureMember(projectId, userId);

      const tasks = await TaskService.getProjectTasks(projectId);

      res.json(tasks);
    } catch (err) {
      next(err);
    }
  }
  /**
   * Get a task for a project (any member).
   */
  static async getTask(req: Request, res: Response, next: NextFunction) {
    try {
      const { taskId, projectId } = req.params;
      const userId = req.user!.id;
      // Ensure user is at least a member
      await ProjectService.ensureMember(projectId, userId);
      if (!taskId) throw new AppError("Task ID is required", 400);
      const task = await TaskService.getTask(taskId);
      res.json(task);
    } catch (err) {
      next(err);
    }
  }
  /**
   * Update task details (only MANAGER or OWNER can do this).
   */
  static async updateTaskDetails(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { taskId } = req.params;
      const { title, description, dueDate } = req.body;
      const update: any = {};
      if (title) update.title = title;
      if (description) update.description = description;
      if (dueDate) update.dueDate = dueDate;
      const managerId = req.user!.id;
      if (!taskId) throw new AppError("Task ID is required", 400);
      if (!title) throw new AppError("Title is required", 400);
      const task = await TaskService.updateTask(taskId, managerId, update);
      res.json(task);
    } catch (err) {
      next(err);
    }
  }
}
