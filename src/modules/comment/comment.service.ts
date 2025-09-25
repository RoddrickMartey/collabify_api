// src/modules/comment/comment.service.ts
import { Comment } from "./comment.schema";
import { Task } from "../task/task.schema";
import { AppError } from "../../utils/appError";
import { ProjectService } from "../project/project.service";
import mongoose from "mongoose";

export class CommentService {
  /**
   * Create a comment (must be a project member)
   */
  static async createComment(taskId: string, userId: string, content: string) {
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      throw new AppError("Invalid task id", 400);
    }

    const task = await Task.findById(taskId).populate("project");
    if (!task) throw new AppError("Task not found", 404);

    // ✅ Ensure user is a member of the project
    await ProjectService.ensureMember(
      (task.project as mongoose.Types.ObjectId).toString(),
      userId
    );

    return Comment.create({
      content,
      task: taskId,
      author: userId,
    });
  }

  /**
   * Update comment (only author, and must belong to the given task)
   */
  static async updateComment(
    commentId: string,
    userId: string,
    content: string,
    taskId: string
  ) {
    if (!mongoose.Types.ObjectId.isValid(commentId)) {
      throw new AppError("Invalid comment id", 400);
    }
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      throw new AppError("Invalid task id", 400);
    }

    const comment = await Comment.findById(commentId);
    if (!comment) throw new AppError("Comment not found", 404);

    // ✅ Ensure comment belongs to the correct task
    if ((comment.task as mongoose.Types.ObjectId).toString() !== taskId) {
      throw new AppError("Comment does not belong to this task", 400);
    }

    // ✅ Only the author can edit
    if ((comment.author as mongoose.Types.ObjectId).toString() !== userId) {
      throw new AppError("You can only edit your own comments", 403);
    }

    comment.content = content;
    await comment.save();
    return comment;
  }

  /**
   * Delete comment (author, or project manager/owner, must belong to the given task)
   */
  static async deleteComment(
    commentId: string,
    userId: string,
    taskId: string
  ) {
    if (!mongoose.Types.ObjectId.isValid(commentId)) {
      throw new AppError("Invalid comment id", 400);
    }
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      throw new AppError("Invalid task id", 400);
    }

    const comment = await Comment.findById(commentId).populate({
      path: "task",
      populate: { path: "project" },
    });

    if (!comment) throw new AppError("Comment not found", 404);

    // ✅ Ensure comment belongs to the correct task
    if ((comment.task as mongoose.Types.ObjectId).toString() !== taskId) {
      throw new AppError("Comment does not belong to this task", 400);
    }

    const projectId = (comment.task as any).project._id.toString();

    // ✅ Author can delete
    if ((comment.author as mongoose.Types.ObjectId).toString() === userId) {
      await Comment.findByIdAndDelete(commentId);
      return { message: "Comment deleted successfully" };
    }

    // ✅ Otherwise, only managers/owner can delete
    await ProjectService.ensureManagerOrOwner(projectId, userId);

    await Comment.findByIdAndDelete(commentId);
    return { message: "Comment deleted successfully" };
  }

  /**
   * Get all comments for a task (must be a project member)
   */
  static async getTaskComments(taskId: string, userId: string) {
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      throw new AppError("Invalid task id", 400);
    }

    const task = await Task.findById(taskId).populate("project");
    if (!task) throw new AppError("Task not found", 404);

    // ✅ Ensure user is a project member
    await ProjectService.ensureMember(
      (task.project as mongoose.Types.ObjectId).toString(),
      userId
    );

    return Comment.find({ task: taskId })
      .populate("author", "fullname email avatar") // needed fields
      .sort({ createdAt: -1 });
  }
}
