import mongoose, { Schema, Document } from "mongoose";

export enum ROLE {
  ADMIN = "ADMIN",
  USER = "USER",
  GUEST = "GUEST",
}

export enum TITLE {
  MR = "MR",
  MRS = "MRS",
  MS = "MS",
  DR = "DR",
  PROF = "PROF",
}

export interface IUser extends Document {
  firstName: string; // First name of the user
  surName: string; // Surname of the user
  otherNames?: string; // Other names (middle names) of the user
  email: string; // Email address of the user
  avatar: {
    url: string | null;
    publicId: string | null;
  }; // Avatar URL and Cloudinary public_id
  password: string; // Hashed password of the user
  title: TITLE; // Title of the user (e.g., Mr., Mrs., Dr., etc.)
  role: ROLE; // Role of the user (e.g., ADMIN, USER, GUEST)
  ownedProjects: mongoose.Types.ObjectId[]; // References to projects owned by the user
  projectLinks: mongoose.Types.ObjectId[]; // References to project memberships
  tasks: mongoose.Types.ObjectId[]; // References to tasks assigned to the user
  comments: mongoose.Types.ObjectId[]; // References to comments made by the user
  createdAt: Date; // Timestamp of when the user was created
  updatedAt: Date; // Timestamp of when the user was last updated
  // Virtuals
  fullname?: string; // virtual
}

const userSchema = new Schema<IUser>(
  {
    firstName: { type: String, required: true },
    surName: { type: String, required: true },
    otherNames: { type: String },
    email: { type: String, required: true, unique: true },
    avatar: {
      url: { type: String, default: null },
      publicId: { type: String, default: null }, // Cloudinary public_id
    },

    password: { type: String, required: true },
    title: { type: String, enum: Object.values(TITLE) },
    role: {
      type: String,
      enum: Object.values(ROLE),
      default: ROLE.USER,
    },
    // Relations
    ownedProjects: [{ type: Schema.Types.ObjectId, ref: "Project" }],
    projectLinks: [{ type: Schema.Types.ObjectId, ref: "ProjectMember" }],
    tasks: [{ type: Schema.Types.ObjectId, ref: "Task" }],
    comments: [{ type: Schema.Types.ObjectId, ref: "Comment" }],
  },
  { timestamps: true }
);

// ✅ Index for faster queries
userSchema.index({ email: 1 });

// --------- Helpers ---------
// Capitalize first letter of a string
function capitalizeFirstLetter(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

//
function toInitials(names: string): string {
  return names
    .trim()
    .split(/\s+/)
    .map((n) => n.charAt(0).toUpperCase() + ".")
    .join(" ");
}

const TITLE_FORMAT: Record<TITLE, string> = {
  [TITLE.MR]: "Mr.",
  [TITLE.MRS]: "Mrs.",
  [TITLE.MS]: "Ms.",
  [TITLE.DR]: "Dr.",
  [TITLE.PROF]: "Prof.",
};

// --------- Pre-save hook (format names nicely) ---------
userSchema.pre<IUser>("save", function (next) {
  this.firstName = capitalizeFirstLetter(this.firstName);
  this.surName = capitalizeFirstLetter(this.surName);
  if (this.otherNames) {
    this.otherNames = this.otherNames
      .split(/\s+/)
      .map((n) => capitalizeFirstLetter(n))
      .join(" ");
  }
  next();
});

// --------- Virtual fullname (with title + initials) ---------
userSchema.virtual("fullname").get(function (this: IUser) {
  const titlePart = this.title ? TITLE_FORMAT[this.title] + " " : "";
  const middle = this.otherNames ? toInitials(this.otherNames) + " " : "";
  return `${titlePart}${this.firstName} ${middle}${this.surName}`.trim();
});

export const User = mongoose.model<IUser>("User", userSchema);
