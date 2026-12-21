
import express from "express";

import {
getProjects,createProjectController,
getProjectByIdController,
deleteProjectController,
updateProjectController
} from "../controllers/project.controller.js";


const router = express.Router();

router.get("/", getProjects);
router.post("/", createProjectController);
router.get("/:id", getProjectByIdController);
router.delete("/:id", deleteProjectController);
router.put("/:id", updateProjectController);

export default router;
