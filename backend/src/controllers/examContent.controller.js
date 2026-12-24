import {
  createNoteService,
  createVideoService,
  getNoteDownloadUrlService,
  listNotesService,
  listVideosService,
  updateNoteService,
  updateVideoService,
} from "../services/examContent.service.js";

export const listNotesController = async (req, res, next) => {
  try {
    const result = await listNotesService(req.query);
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

export const downloadNotePdfController = async (req, res, next) => {
  try {
    const data = await getNoteDownloadUrlService(req.params.id, req.profile.role);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const createNoteController = async (req, res, next) => {
  try {
    const note = await createNoteService(req.body, req.file);
    res.status(201).json({
      success: true,
      message: "Note created successfully",
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

export const updateNoteController = async (req, res, next) => {
  try {
    const note = await updateNoteService(req.params.id, req.body, req.file);
    res.status(200).json({
      success: true,
      message: "Note updated successfully",
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

export const listVideosController = async (req, res, next) => {
  try {
    const result = await listVideosService(req.query);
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

export const createVideoController = async (req, res, next) => {
  try {
    const video = await createVideoService(req.body);
    res.status(201).json({
      success: true,
      message: "Video added successfully",
      data: video,
    });
  } catch (error) {
    next(error);
  }
};

export const updateVideoController = async (req, res, next) => {
  try {
    const video = await updateVideoService(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: "Video updated successfully",
      data: video,
    });
  } catch (error) {
    next(error);
  }
};
