import { EXAM_CATEGORIES } from "../utils/examValidation.js";
import {
  createExamDateService,
  createExamService,
  deleteExamAdminService,
  deleteExamDateAdminService,
  followExamService,
  getExamAdminByIdService,
  getExamDateAdminByIdService,
  getPublishedExamDetailsService,
  getStudentDashboardService,
  getStudentSummaryService,
  listCalendarDatesService,
  listClosingSoonService,
  listExamDatesAdminService,
  listExamsAdminService,
  listPublishedExamsService,
  unfollowExamService,
  updateExamDateService,
  updateExamService,
} from "../services/exam.service.js";

export const getCategoriesController = (req, res) => {
  res.status(200).json({
    success: true,
    count: EXAM_CATEGORIES.length,
    data: EXAM_CATEGORIES,
  });
};

export const listExamsController = async (req, res, next) => {
  try {
    const result = await listPublishedExamsService(req.query);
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

export const getExamDetailsController = async (req, res, next) => {
  try {
    const exam = await getPublishedExamDetailsService(req.params.id, req.query);
    res.status(200).json({
      success: true,
      data: exam,
    });
  } catch (error) {
    next(error);
  }
};

export const listCalendarDatesController = async (req, res, next) => {
  try {
    const dates = await listCalendarDatesService(req.query);
    res.status(200).json({
      success: true,
      count: dates.length,
      data: dates,
    });
  } catch (error) {
    next(error);
  }
};

export const listClosingSoonController = async (req, res, next) => {
  try {
    const dates = await listClosingSoonService(req.query);
    res.status(200).json({
      success: true,
      count: dates.length,
      data: dates,
    });
  } catch (error) {
    next(error);
  }
};

export const listExamsAdminController = async (req, res, next) => {
  try {
    const result = await listExamsAdminService(req.query);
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

export const getExamAdminByIdController = async (req, res, next) => {
  try {
    const exam = await getExamAdminByIdService(req.params.id);
    res.status(200).json({
      success: true,
      data: exam,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteExamAdminController = async (req, res, next) => {
  try {
    const data = await deleteExamAdminService(req.params.id);
    res.status(200).json({
      success: true,
      message: "Exam deleted successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const listExamDatesAdminController = async (req, res, next) => {
  try {
    const result = await listExamDatesAdminService(req.query);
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

export const getExamDateAdminByIdController = async (req, res, next) => {
  try {
    const data = await getExamDateAdminByIdService(req.params.id);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteExamDateAdminController = async (req, res, next) => {
  try {
    const data = await deleteExamDateAdminService(req.params.id);
    res.status(200).json({
      success: true,
      message: "Exam date deleted successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const createExamController = async (req, res, next) => {
  try {
    const exam = await createExamService(req.body);
    res.status(201).json({
      success: true,
      message: "Exam created successfully",
      data: exam,
    });
  } catch (error) {
    next(error);
  }
};

export const updateExamController = async (req, res, next) => {
  try {
    const exam = await updateExamService(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: "Exam updated successfully",
      data: exam,
    });
  } catch (error) {
    next(error);
  }
};

export const createExamDateController = async (req, res, next) => {
  try {
    const created = await createExamDateService(req.body);
    res.status(201).json({
      success: true,
      message: "Exam date added successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const updateExamDateController = async (req, res, next) => {
  try {
    const updated = await updateExamDateService(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: "Exam date updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const followExamController = async (req, res, next) => {
  try {
    const result = await followExamService(req.profile.id, req.params.id);
    res.status(200).json({
      success: true,
      message: "Exam followed",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const unfollowExamController = async (req, res, next) => {
  try {
    const result = await unfollowExamService(req.profile.id, req.params.id);
    res.status(200).json({
      success: true,
      message: "Exam unfollowed",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getStudentDashboardController = async (req, res, next) => {
  try {
    const data = await getStudentDashboardService(req.profile.id, req.query);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getStudentSummaryController = async (req, res, next) => {
  try {
    const data = await getStudentSummaryService(req.profile.id);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};
