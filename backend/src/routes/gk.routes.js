import express from "express";
import { authenticateUser } from "../middleware/auth.middleware.js";
import { attachUserProfile } from "../middleware/profile.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import {
  createGkPostController,
  listGkPostsController,
  updateGkPostController,
} from "../controllers/gk.controller.js";

export const gkPublicRouter = express.Router();
gkPublicRouter.get("/gk", listGkPostsController);

export const gkAdminRouter = express.Router();
gkAdminRouter.post(
  "/gk",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  createGkPostController
);
gkAdminRouter.put(
  "/gk/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  updateGkPostController
);
