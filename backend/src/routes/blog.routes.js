import express from "express";
import { authenticateUser } from "../middleware/auth.middleware.js";
import { attachUserProfile } from "../middleware/profile.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { uploadBlogImage } from "../middleware/examUpload.middleware.js";
import {
  createBlogController,
  deleteBlogAdminController,
  getBlogAdminByIdController,
  getBlogByIdController,
  listBlogsAdminController,
  listBlogsController,
  updateBlogController,
} from "../controllers/blog.controller.js";

export const blogPublicRouter = express.Router();
blogPublicRouter.get("/blogs", listBlogsController);
blogPublicRouter.get("/blogs/:id", getBlogByIdController);

export const blogAdminRouter = express.Router();
blogAdminRouter.get(
  "/blogs",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  listBlogsAdminController
);
blogAdminRouter.get(
  "/blogs/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  getBlogAdminByIdController
);
blogAdminRouter.post(
  "/blogs",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  uploadBlogImage.single("image"),
  createBlogController
);
blogAdminRouter.put(
  "/blogs/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  uploadBlogImage.single("image"),
  updateBlogController
);
blogAdminRouter.delete(
  "/blogs/:id",
  authenticateUser,
  attachUserProfile,
  authorizeRoles("content_writer", "admin"),
  deleteBlogAdminController
);
