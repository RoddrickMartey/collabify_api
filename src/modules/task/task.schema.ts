// src/modules/task/task.schema.ts
import mongoose, { Schema, Document } from "mongoose";
import { IUser } from "../user/user.schema";
import { IProject } from "../project/project.schema";

export enum TASK_STATUS {
  PENDING = "PENDING",
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
}

export interface ITask extends Document {
  title: string;
  description?: string;
  status: TASK_STATUS;
  project: IProject["_id"];
  assignee?: IUser["_id"];
  comments: mongoose.Types.ObjectId[];
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  isOverdue?: boolean; // from virtual
}

const taskSchema = new Schema<ITask>(
  {
    title: { type: String, required: true },
    description: { type: String },
    status: {
      type: String,
      enum: Object.values(TASK_STATUS),
      default: TASK_STATUS.PENDING,
    },
    project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    assignee: { type: Schema.Types.ObjectId, ref: "User" },
    comments: [{ type: Schema.Types.ObjectId, ref: "Comment" }],
    dueDate: { type: Date },
  },
  { timestamps: true }
);

// ✅ Indexes for faster queries
taskSchema.index({ project: 1 });
taskSchema.index({ assignee: 1 });
taskSchema.index({ status: 1 });

// ✅ Virtual field to check overdue
taskSchema.virtual("isOverdue").get(function (this: ITask) {
  return this.dueDate ? this.dueDate < new Date() : false;
});

export const Task = mongoose.model<ITask>("Task", taskSchema);
