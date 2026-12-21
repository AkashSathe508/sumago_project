import express from "express";

import { helpdesk } from "../controllers/helpdesk.controller.js";

const router = express.Router();


router.get("/helpdesk", helpdesk);

export default router;
