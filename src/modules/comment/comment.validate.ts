// src/modules/comment/comment.validate.ts
import Joi from "joi";

export class CommentValidation {
  static createComment = Joi.object({
    content: Joi.string().min(1).required(),
  });

  static updateComment = Joi.object({
    content: Joi.string().min(1).required(),
  });
}
