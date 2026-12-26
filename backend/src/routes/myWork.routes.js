import express from "express";

import { getMyWorkController } from "../controllers/myWork.controller.js";

const router = express.Router();

router.get("/", getMyWorkController);

export default router;
