import {
  createQuestionService,
  deleteQuestionAdminService,
  getQuestionAdminByIdService,
  listQuestionsAdminService,
  updateQuestionService,
  uploadQuestionsExcelService,
} from "../services/question.service.js";

export const listQuestionsAdminController = async (req, res, next) => {
  try {
    const result = await listQuestionsAdminService(req.query);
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

export const getQuestionAdminByIdController = async (req, res, next) => {
  try {
    const data = await getQuestionAdminByIdService(req.params.id);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteQuestionAdminController = async (req, res, next) => {
  try {
    const data = await deleteQuestionAdminService(req.params.id);
    res.status(200).json({
      success: true,
      message: "Question deleted successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const createQuestionController = async (req, res, next) => {
  try {
    const created = await createQuestionService(req.body);
    res.status(201).json({
      success: true,
      message: "Question created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const updateQuestionController = async (req, res, next) => {
  try {
    const updated = await updateQuestionService(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: "Question updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const uploadQuestionsExcelController = async (req, res, next) => {
  try {
    const result = await uploadQuestionsExcelService(req.file, req.body);
    res.status(201).json({
      success: true,
      message: `Processed Excel: ${result.inserted} inserted, ${result.failed.length} failed`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
