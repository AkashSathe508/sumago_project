
import express from "express";

import {
    createTicketCommentController,
    getTicketCommentsController
} from "../controllers/ticketComment.controller.js";

const router = express.Router();

router.post("/:id/comments", createTicketCommentController);
router.get("/:id/comments", getTicketCommentsController);

export default router;
