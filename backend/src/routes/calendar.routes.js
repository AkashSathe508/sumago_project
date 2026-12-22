import express from "express";

import {
  getCalendarTasksController,
} from "../controllers/calendar.controller.js";

const router = express.Router();

router.get("/tasks", getCalendarTasksController);

export default router;