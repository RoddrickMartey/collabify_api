// src/modules/project/project.validate.ts
import Joi from "joi";
import { MEMBER_ROLE } from "../projectMember/projectMember.schema";

export class ProjectValidation {
  // Create a project
  static createProject = Joi.object({
    name: Joi.string().min(1).required().messages({
      "string.empty": "Project name is required",
    }),
    description: Joi.string().optional(),
  });

  // Add member
  static addMember = Joi.object({
    userId: Joi.string().required().messages({
      "string.empty": "User ID is required",
    }),
    role: Joi.string()
      .valid(...Object.values(MEMBER_ROLE))
      .optional()
      .messages({
        "any.only": "Invalid member role",
      }),
  });
}
