
import express from "express";

import {
    createTicketController,
    getAllTicketsController,
    getTicketByIdController,
    assignTicketController,
    updateTicketStatusController,
    updateTicketPriorityController
} from "../controllers/ticket.controller.js";

import { authorizeRoles } from "../middleware/role.middleware.js";

const router = express.Router();

router.post("/", createTicketController);
router.get("/", getAllTicketsController);
router.get("/:id", getTicketByIdController);

router.patch(
  "/:id/assign",
  authorizeRoles("admin", "manager"),
  assignTicketController
);
router.patch("/:id/status", updateTicketStatusController);
router.patch("/:id/priority", updateTicketPriorityController);

export default router;
