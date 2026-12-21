import express from "express";
import {
  getTicketHistoryController,
} from "../controllers/ticketHistory.controller.js";

const router = express.Router();

router.get("/:id/history", getTicketHistoryController);

export default router;