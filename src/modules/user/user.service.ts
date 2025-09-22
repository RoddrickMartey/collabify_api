import { User, IUser, ROLE, TITLE } from "./user.schema";
import bcrypt from "bcryptjs";
import { signToken } from "../../utils/jwt";
import { AppError } from "../../utils/appError";
import { uploadImage } from "../../utils/cloudinaryUpload";
import { deleteImage } from "../../utils/cloudinaryDelete";

// A "safe" user without password
export type SafeUser = Omit<IUser, "password"> & {
  id: string;
  fullname: string;
};

export class UserService {
  // Signup
  static async signup(data: {
    firstName: string;
    surName: string;
    otherNames?: string;
    title?: TITLE;
    email: string;
    password: string;
    role?: ROLE;
    avatarBase64?: string; // <-- base64 string (bytlcode)
  }): Promise<{ user: SafeUser; token: string }> {
    const {
      firstName,
      surName,
      otherNames,
      title,
      email,
      password,
      role,
      avatarBase64,
    } = data;

    // Check if user already exists
    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError("Email already in use", 400);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Prepare avatar object (safe defaults)
    let avatar = {
      url: null as string | null,
      publicId: null as string | null,
    };

    if (avatarBase64) {
      const uploadResult = await uploadImage(avatarBase64); // uploadImage returns { url: string | null, id?:string|null, publicId?:string|null }
      // normalize returned keys (support id or publicId)
      const publicId =
        (uploadResult as any).publicId ?? (uploadResult as any).id ?? null;
      const url = (uploadResult as any).url ?? null;
      avatar = { url, publicId };
    }

    const newUser = await User.create({
      firstName,
      surName,
      otherNames,
      title,
      email,
      password: hashedPassword,
      role: role || ROLE.USER,
      avatar,
    });

    const token = signToken({ id: newUser._id, role: newUser.role });

    return {
      user: UserService.toSafeUserPasswordAndOtherObject(newUser),
      token,
    };
  }

  // Login
  static async login(data: {
    email: string;
    password: string;
  }): Promise<{ user: SafeUser; token: string }> {
    const { email, password } = data;

    const user = await User.findOne({ email });
    if (!user) {
      throw new AppError("Invalid credentials", 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new AppError("Invalid credentials", 401);
    }

    const token = signToken({ id: user._id, role: user.role });

    return {
      user: UserService.toSafeUserPasswordAndOtherObject(user),
      token,
    };
  }

  // Get user by ID
  static async getUserById(id: string): Promise<SafeUser> {
    const user = await User.findById(id);
    if (!user) {
      throw new AppError("User not found", 404);
    }
    return UserService.toSafeUser(user);
  }

  // Update general user info (name, title, role, etc.)
  static async updateUser(
    id: string,
    data: Partial<{
      firstName: string;
      surName: string;
      otherNames: string;
      title: TITLE;
      role: ROLE;
    }>
  ): Promise<SafeUser> {
    const user = await User.findById(id);
    if (!user) throw new AppError("User not found", 404);

    // Apply updates (only overwrite if provided)
    if (data.firstName !== undefined) user.firstName = data.firstName;
    if (data.surName !== undefined) user.surName = data.surName;
    if (data.otherNames !== undefined) user.otherNames = data.otherNames;
    if (data.title !== undefined) user.title = data.title;
    if (data.role !== undefined) user.role = data.role;

    await user.save();

    return UserService.toSafeUserPasswordAndOtherObject(user);
  }

  // Update user
  static async updateAvatar(
    id: string,
    avatarBase64: string
  ): Promise<SafeUser> {
    const user = await User.findById(id);
    if (!user) throw new AppError("User not found", 404);

    // Delete old avatar (best-effort)
    if (user.avatar?.publicId) {
      try {
        await deleteImage(user.avatar.publicId);
      } catch (e) {
        console.warn("Old avatar deletion warning:", e);
      }
    }

    // Ensure base64 is provided
    if (!avatarBase64) {
      throw new AppError("No avatar provided", 400);
    }

    // Upload new avatar
    const uploadResult = await uploadImage(avatarBase64);

    // Normalize result
    const publicId =
      (uploadResult as any).publicId ?? (uploadResult as any).id ?? null;

    const url = uploadResult?.url ?? null;

    user.avatar = { url, publicId };
    await user.save();

    return UserService.toSafeUserPasswordAndOtherObject(user);
  }

  // Update password
  static async updatePassword(
    id: string,
    oldPassword: string,
    newPassword: string
  ): Promise<void> {
    const user = await User.findById(id);
    if (!user) throw new AppError("User not found", 404);

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) throw new AppError("Old password is incorrect", 400);

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
  }

  // Delete user
  static async deleteUser(id: string): Promise<void> {
    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) throw new AppError("User not found", 404);
  }

  // Get all users
  static async getAllUsers(): Promise<SafeUser[]> {
    const users = await User.find();
    return users.map(UserService.toSafeUserPasswordAndOtherObject);
  }

  // Search by name
  static async getAllUserBySearch(
    name: string,
    currentUserRole: ROLE
  ): Promise<SafeUser[]> {
    // Build basic regex query
    const searchQuery: any = {
      $or: [
        { firstName: { $regex: name, $options: "i" } },
        { surName: { $regex: name, $options: "i" } },
        { otherNames: { $regex: name, $options: "i" } },
      ],
    };

    // If current user is not admin, exclude admin users
    if (currentUserRole !== ROLE.ADMIN) {
      searchQuery.role = { $ne: ROLE.ADMIN };
    }

    const users = await User.find(searchQuery);

    return users.map(UserService.toSafeUserPasswordAndOtherObject);
  }

  // Helpers: remove password, expose fullname
  private static toSafeUserPasswordAndOtherObject(user: IUser): SafeUser {
    const obj = user.toObject({ virtuals: true }); // include fullname virtual
    const { comments, tasks, projectLinks, ownedProjects, password, ...safe } =
      obj;
    return { ...safe, id: obj._id.toString(), fullname: obj.fullname };
  }

  private static toSafeUser(user: IUser): SafeUser {
    const obj = user.toObject({ virtuals: true });
    const { password, ...safe } = obj;
    return { ...safe, id: obj._id.toString(), fullname: obj.fullname };
  }
}
