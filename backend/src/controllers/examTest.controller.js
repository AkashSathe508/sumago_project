import {
  createTestService,
  deleteTestAdminService,
  getResultByIdService,
  getTestAdminByIdService,
  getTodayQuizService,
  listTestsAdminService,
  listTestsService,
  saveAnswersService,
  startOrResumeTestService,
  submitTestService,
  updateTestService,
} from "../services/examTest.service.js";

export const listTestsController = async (req, res, next) => {
  try {
    const result = await listTestsService(req.query);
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

export const startOrResumeTestController = async (req, res, next) => {
  try {
    const data = await startOrResumeTestService(req.params.id, req.profile.id, req.query);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getTodayQuizController = async (req, res, next) => {
  try {
    const data = await getTodayQuizService(req.profile.id, req.query);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const submitTestController = async (req, res, next) => {
  try {
    const data = await submitTestService(req.params.id, req.profile.id, req.body);
    res.status(201).json({
      success: true,
      message: "Test submitted successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getResultController = async (req, res, next) => {
  try {
    const data = await getResultByIdService(req.params.id, req.profile.id, req.query);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const createTestController = async (req, res, next) => {
  try {
    const created = await createTestService(req.body);
    res.status(201).json({
      success: true,
      message: "Test created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const saveAnswersController = async (req, res, next) => {
  try {
    const data = await saveAnswersService(req.params.id, req.profile.id, req.body);
    res.status(200).json({
      success: true,
      message: "Answers saved",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const listTestsAdminController = async (req, res, next) => {
  try {
    const result = await listTestsAdminService(req.query);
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

export const getTestAdminByIdController = async (req, res, next) => {
  try {
    const data = await getTestAdminByIdService(req.params.id);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTestAdminController = async (req, res, next) => {
  try {
    const data = await deleteTestAdminService(req.params.id);
    res.status(200).json({
      success: true,
      message: "Test deleted successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTestController = async (req, res, next) => {
  try {
    const updated = await updateTestService(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: "Test updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
