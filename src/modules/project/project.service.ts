// src/modules/project/project.service.ts
import { Project, IProject } from "./project.schema";
import {
  ProjectMember,
  IProjectMember,
  MEMBER_ROLE,
} from "../projectMember/projectMember.schema";
import { User } from "../user/user.schema";
import { Task } from "../task/task.schema";
import mongoose from "mongoose";
import { AppError } from "../../utils/appError";

export interface IProjectSummary {
  project: IProject;
  memberCount: number;
  taskCount: number;
}

export class ProjectService {
  /**
   * Get project summary: name, description, owner, counts of members & tasks
   */
  static async getProjectSummary(projectId: string): Promise<IProjectSummary> {
    const project = await Project.findById(projectId)
      .populate("owner", "email fullname avatar")
      .lean({ virtuals: true });

    if (!project) throw new AppError("Project not found", 404);

    const memberCount = await ProjectMember.countDocuments({
      project: projectId,
    });
    const taskCount = await Task.countDocuments({ project: projectId });

    return { project, memberCount, taskCount };
  }

  /**
   * Create a project and add the owner as the first MANAGER
   */
  static async createProject(
    name: string,
    ownerId: string,
    description?: string
  ): Promise<IProject> {
    const owner = await User.findById(ownerId);
    if (!owner) throw new AppError("Owner not found", 404);

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const project = await Project.create(
        [
          {
            name,
            owner: owner._id,
            description,
            tasks: [],
          },
        ],
        { session }
      );

      // Owner is automatically a MANAGER
      await ProjectMember.create(
        [
          {
            user: owner._id,
            project: project[0]._id,
            role: MEMBER_ROLE.MANAGER,
          },
        ],
        { session }
      );

      await session.commitTransaction();
      session.endSession();

      return project[0];
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw error;
    }
  }

  /**
   * Add a member (only MANAGER or OWNER can add members)
   */
  static async addMember(
    projectId: string,
    currentUserId: string,
    userId: string,
    role: MEMBER_ROLE = MEMBER_ROLE.MEMBER
  ): Promise<IProjectMember> {
    const project = await Project.findById(projectId);
    if (!project) throw new AppError("Project not found", 404);

    // Check if current user is MANAGER or OWNER
    const currentMember = await ProjectMember.findOne({
      project: projectId,
      user: currentUserId,
    });
    if (!currentMember || ![MEMBER_ROLE.MANAGER].includes(currentMember.role)) {
      throw new AppError("Only managers can add members", 403);
    }

    const user = await User.findById(userId);
    if (!user) throw new AppError("User not found", 404);

    const existing = await ProjectMember.findOne({
      project: projectId,
      user: userId,
    });
    if (existing) throw new AppError("User already a member", 400);

    return ProjectMember.create({
      project: projectId,
      user: userId,
      role,
    });
  }

  /**
   * Remove a member (only MANAGER or OWNER can do this; cannot remove owner)
   */
  static async removeMember(
    projectId: string,
    currentUserId: string,
    userId: string
  ): Promise<{ message: string }> {
    const project = await Project.findById(projectId);
    if (!project) throw new AppError("Project not found", 404);

    // Prevent removing the owner
    if (project.owner!.toString() === userId) {
      throw new AppError("Cannot remove the project owner", 400);
    }

    // Ensure current user has permission
    const currentMember = await ProjectMember.findOne({
      project: projectId,
      user: currentUserId,
    });
    if (!currentMember || ![MEMBER_ROLE.MANAGER].includes(currentMember.role)) {
      throw new AppError("Only managers can remove members", 403);
    }

    const member = await ProjectMember.findOneAndDelete({
      project: projectId,
      user: userId,
    });

    if (!member) throw new AppError("User is not a member", 404);

    return { message: "Member removed successfully" };
  }

  /**
   * Get all members of a project
   */
  static async getProjectMembers(projectId: string): Promise<IProjectMember[]> {
    const members = await ProjectMember.find({ project: projectId })
      .populate("user", "email fullname avatar") // needed fields
      .populate("project", "name")
      .lean({ virtuals: true }); // include virtuals like fullname

    return members as IProjectMember[]; // cast to match return type
  }

  /**
   * Delete a project (only OWNER can delete)
   */
  static async deleteProject(
    projectId: string,
    currentUserId: string
  ): Promise<{ message: string }> {
    const project = await Project.findById(projectId);
    if (!project) throw new AppError("Project not found", 404);

    if (project.owner!.toString() !== currentUserId) {
      throw new AppError("Only the owner can delete this project", 403);
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Remove members
      await ProjectMember.deleteMany({ project: projectId }, { session });

      // Remove the project
      await Project.findByIdAndDelete(projectId, { session });

      await session.commitTransaction();
      session.endSession();

      return { message: "Project deleted successfully" };
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      throw err;
    }
  }

  /**
   *  update project details (only MANAGER or OWNER can update)
   */
  static async updateProject(
    projectId: string,
    currentUserId: string,
    updates: Partial<{ name: string; description: string }>
  ): Promise<IProject> {
    const project = await Project.findById(projectId);
    if (!project) throw new AppError("Project not found", 404);
    // Ensure current user is MANAGER or OWNER
    const currentMember = await ProjectMember.findOne({
      project: projectId,
      user: currentUserId,
    });
    if (!currentMember || ![MEMBER_ROLE.MANAGER].includes(currentMember.role)) {
      throw new AppError("Only managers can update project details", 403);
    }
    Object.assign(project, updates);
    await project.save();
    return project;
  }

  /**
   * Find membership record for a user in a project.
   * Returns the membership doc or null if not a member.
   */
  static async getMembership(
    projectId: string,
    userId: string
  ): Promise<IProjectMember | null> {
    if (
      !mongoose.Types.ObjectId.isValid(projectId) ||
      !mongoose.Types.ObjectId.isValid(userId)
    ) {
      return null;
    }
    return ProjectMember.findOne({ project: projectId, user: userId });
  }

  /**
   * Ensure the user is a member of the project. Throws if not.
   */
  static async ensureMember(
    projectId: string,
    userId: string
  ): Promise<IProjectMember> {
    const member = await this.getMembership(projectId, userId);
    if (!member) {
      throw new AppError("User is not a member of this project", 403);
    }
    return member;
  }

  /**
   * Ensure the user is a MANAGER OR the project owner.
   * Returns an object with the project (always present) and membership (if not owner).
   */
  static async ensureManagerOrOwner(
    projectId: string,
    userId: string
  ): Promise<{ project: IProject; member?: IProjectMember }> {
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      throw new AppError("Invalid project id", 400);
    }

    const project = await Project.findById(projectId);
    if (!project) throw new AppError("Project not found", 404);

    // Owner always has manager rights
    if (project.owner!.toString() === userId) {
      return { project };
    }

    const member = await ProjectMember.findOne({
      project: projectId,
      user: userId,
    });
    if (!member || member.role !== MEMBER_ROLE.MANAGER) {
      throw new AppError(
        "Only managers or the owner can perform this action",
        403
      );
    }

    return { project, member };
  }

  /**
   * Ensure the user is the project owner.
   */
  static async ensureOwner(
    projectId: string,
    userId: string
  ): Promise<IProject> {
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      throw new AppError("Invalid project id", 400);
    }
    const project = await Project.findById(projectId);
    if (!project) throw new AppError("Project not found", 404);
    if (project.owner!.toString() !== userId)
      throw new AppError("Only the owner can perform this action", 403);
    return project;
  }
}
