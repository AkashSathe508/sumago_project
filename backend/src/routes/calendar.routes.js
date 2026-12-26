import express from "express";

import {
  getCalendarTasksController,
  getCalendarIcsController,
} from "../controllers/calendar.controller.js";

const router = express.Router();

router.get("/tasks", getCalendarTasksController);
router.get("/tasks.ics", getCalendarIcsController);

export default router;
