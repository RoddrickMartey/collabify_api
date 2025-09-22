// src/modules/user/admin.controller.ts
import { Request, Response, NextFunction } from "express";
import { UserService, SafeUser } from "./user.service";
import { AppError } from "../../utils/appError";
import { ROLE, TITLE } from "./user.schema"; // ✅ Include TITLE for validation

export class AdminController {
  /**
   * Get all users
   * @param req
   * @param res users [{id, fullname, email, role}]
   * @param next
   */
  static async getAllUsers(req: Request, res: Response, next: NextFunction) {
    try {
      if (req.user?.role !== ROLE.ADMIN) {
        throw new AppError("Access denied", 403);
      }
      const users: SafeUser[] = await UserService.getAllUsers();
      res.json(users); // SafeUser already hides password
    } catch (err) {
      next(err);
    }
  }

  /**
   * Search users by name
   * @param req query.name
   * @param res users [{id, fullname, email, role}]
   * @param next
   */
  static async getAllUserBySearch(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      if (req.user?.role !== ROLE.ADMIN) {
        throw new AppError("Access denied", 403);
      }

      const name: string = req.query.name as string;
      if (!name) throw new AppError("Search term required", 400);

      const users: SafeUser[] = await UserService.getAllUserBySearch(
        name,
        req.user.role
      );
      res.json(users);
    } catch (err) {
      next(err);
    }
  }

  /**
   * Get single user by id
   * @param req params.id
   * @param res user {id, fullname, email, role}
   * @param next
   */
  static async getUserById(req: Request, res: Response, next: NextFunction) {
    try {
      if (req.user?.role !== ROLE.ADMIN) {
        throw new AppError("Access denied", 403);
      }
      const userId = req.params.id;
      const user: SafeUser = await UserService.getUserById(userId);
      res.json(user);
    } catch (err) {
      next(err);
    }
  }

  /**
   * Update user by id
   * @param req params.id, body {title?, firstName?, otherNames?, surName?, email?, role?}
   * @param res updated user {id, fullname, email, role}
   * @param next
   */
  static async updateUser(req: Request, res: Response, next: NextFunction) {
    try {
      if (req.user?.role !== ROLE.ADMIN) {
        throw new AppError("Access denied", 403);
      }
      const userId = req.params.id;
      const data = req.body;

      // ✅ Validate title if included
      if (data.title && !Object.values(TITLE).includes(data.title)) {
        throw new AppError("Invalid title", 400);
      }

      const user: SafeUser = await UserService.updateUser(userId, data);
      res.json(user);
    } catch (err) {
      next(err);
    }
  }

  /**
   * Delete user by id
   * @param req params.id
   * @param res delete message
   * @param next
   */
  static async deleteUser(req: Request, res: Response, next: NextFunction) {
    try {
      if (req.user?.role !== ROLE.ADMIN) {
        throw new AppError("Access denied", 403);
      }
      const userId = req.params.id;
      await UserService.deleteUser(userId);
      res.json({ message: "User deleted successfully" });
    } catch (err) {
      next(err);
    }
  }
}
