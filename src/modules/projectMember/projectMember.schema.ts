import mongoose, { Schema, Document } from "mongoose";
import { IUser } from "../user/user.schema";
import { IProject } from "../project/project.schema";

export enum MEMBER_ROLE {
  MEMBER = "MEMBER",
  MANAGER = "MANAGER",
  VIEWER = "VIEWER",
}

export interface IProjectMember extends Document {
  user: IUser["_id"];
  project: IProject["_id"];
  role: MEMBER_ROLE;
  joinedAt: Date;
}

const projectMemberSchema = new Schema<IProjectMember>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    role: {
      type: String,
      enum: Object.values(MEMBER_ROLE),
      default: MEMBER_ROLE.MEMBER,
    },
    joinedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

export const ProjectMember = mongoose.model<IProjectMember>(
  "ProjectMember",
  projectMemberSchema
);
