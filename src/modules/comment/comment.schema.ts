import mongoose, { Schema, Document } from "mongoose";
import { IUser } from "../user/user.schema";
import { ITask } from "../task/task.schema";

export interface IComment extends Document {
  content: string;
  task: ITask["_id"];
  author: IUser["_id"];
  createdAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    content: { type: String, required: true },
    task: { type: Schema.Types.ObjectId, ref: "Task", required: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Comment = mongoose.model<IComment>("Comment", commentSchema);
