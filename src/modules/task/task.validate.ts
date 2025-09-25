// src/modules/task/task.validate.ts
import Joi from "joi";
import { TASK_STATUS } from "./task.schema";

export class TaskValidation {
  // Create a task
  static create = Joi.object({
    title: Joi.string().min(1).required().messages({
      "string.empty": "Title is required",
    }),
    description: Joi.string().optional(),
    dueDate: Joi.string().isoDate().optional(), // ISO date string
    assigneeId: Joi.string().optional(),
  });

  // Reassign task
  static reassign = Joi.object({
    newAssigneeId: Joi.string().min(1).required().messages({
      "string.empty": "New assignee ID is required",
    }),
  });

  // Update task status
  static updateStatus = Joi.object({
    status: Joi.string()
      .valid(...Object.values(TASK_STATUS))
      .required()
      .messages({
        "any.only": "Invalid task status",
      }),
  });

  // Delete task → nothing in body
  static delete = Joi.object({});

  // Get all tasks → nothing in body
  static getProjectTasks = Joi.object({});

  // Get single task → nothing in body
  static getTask = Joi.object({});

  static update = Joi.object({
    title: Joi.string().min(1).optional(),
    description: Joi.string().optional(),
    dueDate: Joi.string().isoDate().optional(), // ISO date string
  });
}
