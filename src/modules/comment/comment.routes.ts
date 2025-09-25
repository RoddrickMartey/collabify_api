// src/modules/comment/comment.routes.ts
import { Router } from "express";
import { CommentController } from "./comment.controller";
import { authMiddleware } from "../../middleware/authMiddleware";
import { validate } from "../../middleware/validate";
import { CommentValidation } from "./comment.validate";
import { createRateLimiter } from "../../middleware/rateLimiter";

const createCommentLimiter = createRateLimiter(20, 60 * 1000); // 20 requests per minute
const getCommentsLimiter = createRateLimiter(50, 60 * 1000); // 50 requests per minute
const updateCommentLimiter = createRateLimiter(30, 60 * 1000); // 30 requests per minute
const deleteCommentLimiter = createRateLimiter(20, 60 * 1000); // 20 requests per minute

const router = Router({ mergeParams: true });
// mergeParams → lets us access :taskId from parent route

// Routes

// Create a comment
router.post(
  "/",
  authMiddleware,
  createCommentLimiter,
  validate(CommentValidation.createComment),
  CommentController.createComment
);

// Get, Update, Delete comments
router.get(
  "/",
  authMiddleware,
  getCommentsLimiter,
  validate(CommentValidation.updateComment),
  CommentController.getTaskComments
);
router.put(
  "/:commentId",
  authMiddleware,
  updateCommentLimiter,
  CommentController.updateComment
);
router.delete(
  "/:commentId",
  authMiddleware,
  deleteCommentLimiter,
  CommentController.deleteComment
);

export default router;
