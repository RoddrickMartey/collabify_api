import { Request, Response, NextFunction } from "express";
import { UserService, SafeUser } from "./user.service";
import { ROLE, TITLE } from "./user.schema";
import { AppError } from "../../utils/appError";

export class UserController {
  // Signup
  static async signup(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        firstName,
        surName,
        otherNames,
        title,
        email,
        password,
        role,
        avatarBase64,
      } = req.body;

      // ✅ Enforce title from enum
      if (title && !Object.values(TITLE).includes(title)) {
        throw new AppError("Invalid title", 400);
      }

      const result = await UserService.signup({
        firstName,
        surName,
        otherNames,
        title,
        email,
        password,
        role,
        avatarBase64, // <-- pass base64 directly
      });

      res.cookie("token", result.token, {
        maxAge: 5 * 60 * 60 * 1000,
        httpOnly: true,
      });
      res.status(201).json(result.user);
    } catch (err) {
      next(err);
    }
  }

  // Login
  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      const result = await UserService.login({ email, password });

      res.cookie("token", result.token, {
        maxAge: 5 * 60 * 60 * 1000,
        httpOnly: true,
      });
      res.status(200).json(result.user);
    } catch (err) {
      next(err);
    }
  }

  // Get current user profile (from token)
  static async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const user: SafeUser = await UserService.getUserById(userId);
      res.json(user);
    } catch (err) {
      next(err);
    }
  }

  // Update current user (profile info, but not role unless admin)
  static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const data = req.body;

      // ✅ Prevent role change unless ADMIN
      if (data.role && req.user?.role !== ROLE.ADMIN) {
        delete data.role;
      }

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

  // Update only avatar
  static async updateAvatar(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const { avatarBase64 } = req.body;

      if (!avatarBase64) throw new AppError("No avatar provided", 400);
      const user: SafeUser = await UserService.updateAvatar(
        userId,
        avatarBase64
      );
      res.json(user);
    } catch (err) {
      next(err);
    }
  }

  // Update password
  static async updatePassword(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const { oldPassword, newPassword } = req.body;
      await UserService.updatePassword(userId, oldPassword, newPassword);
      res.json({ message: "Password updated successfully" });
    } catch (err) {
      next(err);
    }
  }

  //
  static async getAllUserBySearch(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const name: string = req.query.name as string;
      if (!name) throw new AppError("Search term required", 400);

      const users: SafeUser[] = await UserService.getAllUserBySearch(
        name,
        req.user!.role
      );
      res.json(users);
    } catch (err) {
      next(err);
    }
  }

  // Delete user
  static async deleteProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      await UserService.deleteUser(userId);
      res.json({ message: "User deleted successfully" });
    } catch (err) {
      next(err);
    }
  }

  // Admin-only: get all users
  static async getAllUsers(req: Request, res: Response, next: NextFunction) {
    try {
      if (req.user?.role !== ROLE.ADMIN) {
        throw new AppError("Access denied", 403);
      }
      const users = await UserService.getAllUsers();
      res.json(users);
    } catch (err) {
      next(err);
    }
  }

  static async logout(req: Request, res: Response, next: NextFunction) {
    try {
      res.clearCookie("token");
      res.json({ message: "Logged out successfully" });
    } catch (err) {
      next(err);
    }
  }
}
