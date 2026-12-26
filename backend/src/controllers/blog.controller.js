import {
  createBlogService,
  getPublishedBlogByIdService,
  listPublishedBlogsService,
  updateBlogService,
} from "../services/blog.service.js";

export const listBlogsController = async (req, res, next) => {
  try {
    const result = await listPublishedBlogsService(req.query);
    res.status(200).json({
      success: true,
      count: result.items.length,
      total: result.total,
      page: result.page,
      totalPages: result.totalPages,
      data: result.items,
    });
  } catch (error) {
    next(error);
  }
};

export const getBlogByIdController = async (req, res, next) => {
  try {
    const blog = await getPublishedBlogByIdService(req.params.id, req.query);
    res.status(200).json({
      success: true,
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

export const createBlogController = async (req, res, next) => {
  try {
    const blog = await createBlogService(req.body, req.profile.id, req.file);
    res.status(201).json({
      success: true,
      message: "Blog created successfully",
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBlogController = async (req, res, next) => {
  try {
    const blog = await updateBlogService(req.params.id, req.body, req.file);
    res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      data: blog,
    });
  } catch (error) {
    next(error);
  }
};
