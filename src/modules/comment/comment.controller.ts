// src/modules/comment/comment.controller.ts
import { Request, Response, NextFunction } from "express";
import { CommentService } from "./comment.service";
import { AppError } from "../../utils/appError";

export class CommentController {
  /**
   * Create a new comment (only project members can comment)
   */
  static async createComment(req: Request, res: Response, next: NextFunction) {
    try {
      const { taskId } = req.params; // from nested route
      const { content } = req.body;
      const userId = req.user!.id;

      if (!content) throw new AppError("Content is required", 400);

      const comment = await CommentService.createComment(
        taskId,
        userId,
        content
      );
      res.status(201).json(comment);
    } catch (err) {
      next(err);
    }
  }

  /**
   * Update a comment (only by the author)
   */
  static async updateComment(req: Request, res: Response, next: NextFunction) {
    try {
      const { taskId, commentId } = req.params;
      const { content } = req.body;
      const userId = req.user!.id;

      if (!content) throw new AppError("Content is required", 400);

      const comment = await CommentService.updateComment(
        commentId,
        userId,
        content,
        taskId
      );
      res.json(comment);
    } catch (err) {
      next(err);
    }
  }

  /**
   * Delete a comment (by author OR project manager/owner)
   */
  static async deleteComment(req: Request, res: Response, next: NextFunction) {
    try {
      const { taskId, commentId } = req.params;
      const userId = req.user!.id;

      const result = await CommentService.deleteComment(
        commentId,
        userId,
        taskId
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * Get all comments for a task
   */
  static async getTaskComments(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { taskId } = req.params;
      const userId = req.user!.id;

      const comments = await CommentService.getTaskComments(taskId, userId);
      res.json(comments);
    } catch (err) {
      next(err);
    }
  }
}
