// src/modules/comment/comment.routes.ts
import { Router } from "express";
import { CommentController } from "./comment.controller";
import { authMiddleware } from "../../middleware/authMiddleware";

const router = Router({ mergeParams: true });
// mergeParams → lets us access :taskId from parent route

router.post("/", authMiddleware, CommentController.createComment);
router.get("/", authMiddleware, CommentController.getTaskComments);
router.put("/:commentId", authMiddleware, CommentController.updateComment);
router.delete("/:commentId", authMiddleware, CommentController.deleteComment);

export default router;
