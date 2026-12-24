
import express from "express";

import {
  getProjects,
  createProjectController,
  getProjectByIdController,
  deleteProjectController,
  updateProjectController,
} from "../controllers/project.controller.js";

import {
  addProjectMemberController,
  getProjectMembersController,
  removeProjectMemberController,
} from "../controllers/projectMember.controller.js";

import { authorizeRoles } from "../middleware/role.middleware.js";

const router = express.Router();

// Project routes
router.get("/", getProjects);
router.post("/", authorizeRoles("admin", "manager"), createProjectController);
router.get("/:id", getProjectByIdController);
router.delete("/:id", deleteProjectController);
router.put("/:id", updateProjectController);

// Project member routes
router.post(
  "/:id/members",
  authorizeRoles("admin", "manager"),
  addProjectMemberController
);

router.get(
  "/:id/members",
  getProjectMembersController
);

router.delete(
  "/:id/members/:userId",
  authorizeRoles("admin", "manager"),
  removeProjectMemberController
);

export default router;
