import {
  createGkPostService,
  deleteGkPostAdminService,
  getGkPostAdminByIdService,
  listGkPostsAdminService,
  listGkPostsService,
  updateGkPostService,
} from "../services/gk.service.js";

export const listGkPostsController = async (req, res, next) => {
  try {
    const result = await listGkPostsService(req.query);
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

export const listGkPostsAdminController = async (req, res, next) => {
  try {
    const result = await listGkPostsAdminService(req.query);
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

export const getGkPostAdminByIdController = async (req, res, next) => {
  try {
    const data = await getGkPostAdminByIdService(req.params.id);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteGkPostAdminController = async (req, res, next) => {
  try {
    const data = await deleteGkPostAdminService(req.params.id);
    res.status(200).json({
      success: true,
      message: "GK post deleted successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const createGkPostController = async (req, res, next) => {
  try {
    const post = await createGkPostService(req.body);
    res.status(201).json({
      success: true,
      message: "GK post created successfully",
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

export const updateGkPostController = async (req, res, next) => {
  try {
    const post = await updateGkPostService(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: "GK post updated successfully",
      data: post,
    });
  } catch (error) {
    next(error);
  }
};
