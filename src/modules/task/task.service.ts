import { Task, ITask, TASK_STATUS } from "./task.schema";
import { Project } from "../project/project.schema";
import { MEMBER_ROLE } from "../projectMember/projectMember.schema";
// import { User } from "../user/user.schema";
import { AppError } from "../../utils/appError";
import mongoose from "mongoose";
import { ProjectService } from "../project/project.service";

export class TaskService {
  /**
   * Create a task (only MANAGER or OWNER can create).
   * Optional assigneeId can be provided (must be a project member).
   */
  static async createTask(
    projectId: string,
    creatorId: string,
    title: string,
    description?: string,
    dueDate?: Date,
    assigneeId?: string
  ): Promise<ITask> {
    // ensure creator has manager or owner rights
    const { project } = await ProjectService.ensureManagerOrOwner(
      projectId,
      creatorId
    );

    // If assignee provided, ensure assignee is a project member (or owner)
    if (assigneeId) {
      // allow owner too
      if (project.owner!.toString() !== assigneeId) {
        const assMember = await ProjectService.getMembership(
          projectId,
          assigneeId
        );
        if (!assMember)
          throw new AppError("Assignee must be a project member", 400);
      }
    }

    // create task
    const task = await Task.create({
      title,
      description,
      project: projectId,
      assignee: assigneeId || undefined,
      dueDate,
      status: TASK_STATUS.PENDING,
    });

    // push into project's tasks array (keeps denormalized reference)
    project.tasks = project.tasks || [];
    project.tasks.push(task._id as mongoose.Types.ObjectId);
    await project.save();

    return task;
  }

  /**
   * Reassign a task (only MANAGER or OWNER can reassign).
   * newAssignee must be a project member (or owner).
   */
  static async reassignTask(
    taskId: string,
    managerId: string,
    newAssigneeId: string
  ): Promise<ITask> {
    const task = await Task.findById(taskId).populate("project");
    if (!task) throw new AppError("Task not found", 404);

    const projectId = (task.project as any)._id ?? task.project;
    // ensure manager rights
    const { project } = await ProjectService.ensureManagerOrOwner(
      projectId.toString(),
      managerId
    );

    // allow owner or project member as assignee
    if (project.owner!.toString() !== newAssigneeId) {
      const assMember = await ProjectService.getMembership(
        projectId.toString(),
        newAssigneeId
      );
      if (!assMember)
        throw new AppError("New assignee must be a project member", 400);
    }

    task.assignee = newAssigneeId as any;
    await task.save();
    return task;
  }

  /**
   * Update task status (assignee OR manager/owner can update)
   */
  static async updateTaskStatus(
    taskId: string,
    userId: string,
    status: TASK_STATUS
  ): Promise<ITask> {
    const task = await Task.findById(taskId).populate("project");
    if (!task) throw new AppError("Task not found", 404);

    const projectId = (task.project as any)._id ?? task.project;
    const project = await Project.findById(projectId);
    if (!project) throw new AppError("Project not found", 404);

    const isAssignee = task.assignee?.toString() === userId;
    const isOwner = project.owner!.toString() === userId;

    // check manager membership if not assignee/owner
    let isManager = false;
    if (!isAssignee && !isOwner) {
      const member = await ProjectService.getMembership(
        projectId.toString(),
        userId
      );
      if (member && member.role === MEMBER_ROLE.MANAGER) isManager = true;
    }

    if (!isAssignee && !isOwner && !isManager) {
      throw new AppError("Not authorized to update task status", 403);
    }

    task.status = status;
    await task.save();
    return task;
  }

  /**
   * Delete task (only MANAGER or OWNER can delete).
   * Also remove the task id from project's tasks array.
   */
  static async deleteTask(
    taskId: string,
    userId: string
  ): Promise<{ message: string }> {
    const task = await Task.findById(taskId).populate("project");
    if (!task) throw new AppError("Task not found", 404);

    const projectId = (task.project as any)._id ?? task.project;
    // ensure manager or owner
    await ProjectService.ensureManagerOrOwner(projectId.toString(), userId);

    // remove the task
    await Task.findByIdAndDelete(taskId);

    // remove reference from project.tasks if present
    const project = await Project.findById(projectId);
    if (project) {
      project.tasks = (project.tasks || []).filter(
        (t: any) => t.toString() !== taskId
      );
      await project.save();
    }

    return { message: "Task deleted successfully" };
  }

  /**
   * Get all tasks for a project
   */
  static async getProjectTasks(projectId: string): Promise<ITask[]> {
    return Task.find({ project: projectId }).populate(
      "assignee",
      "email fullname avatar"
    );
  }

  /**
   * Get a task for a project
   */
  static async getTask(taskId: string): Promise<ITask> {
    const task = await Task.findById(taskId).populate(
      "assignee",
      "email fullname avatar"
    );
    if (!task) throw new AppError("Task not found", 404);
    return task;
  }

  /**
   * Update a task (only MANAGER or OWNER can update).
   */
  static async updateTask(
    taskId: string,
    userId: string,
    updates: {
      title?: string;
      description?: string;
      dueDate?: Date;
    }
  ): Promise<ITask> {
    const task = await Task.findById(taskId).populate("project");
    if (!task) throw new AppError("Task not found", 404);
    const projectId = (task.project as any)._id ?? task.project;
    // ensure manager or owner
    await ProjectService.ensureManagerOrOwner(projectId.toString(), userId);
    // apply updates
    if (updates.title !== undefined) task.title = updates.title;
    if (updates.description !== undefined)
      task.description = updates.description;
    if (updates.dueDate !== undefined) task.dueDate = updates.dueDate;
    await task.save();
    return task;
  }
}
