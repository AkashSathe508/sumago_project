import { fetchTicketHistory } from "../services/ticketHistory.service.js";

export const getTicketHistoryController = async (req, res, next) => {
  try {
    const { id } = req.params;

    const history = await fetchTicketHistory(id);

    res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};