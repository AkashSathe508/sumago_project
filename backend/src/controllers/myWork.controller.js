import { fetchMyWork } from "../services/myWork.service.js";

export const getMyWorkController = async (req, res, next) => {
  try {
    const result = await fetchMyWork(req.profile.id, req.profile.role);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};
