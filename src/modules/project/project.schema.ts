import mongoose, { Schema, Document } from "mongoose";
import { IUser } from "../user/user.schema";

export interface IProject extends Document {
  name: string;
  owner: IUser["_id"];
  members: mongoose.Types.ObjectId[];
  description?: string;
  tasks: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    name: { type: String, required: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    members: [{ type: Schema.Types.ObjectId, ref: "ProjectMember" }],
    description: { type: String },
    tasks: [{ type: Schema.Types.ObjectId, ref: "Task" }],
  },
  { timestamps: true }
);

export const Project = mongoose.model<IProject>("Project", projectSchema);
