import {
  fetchReportSummary,
  exportReportXlsx,
} from "../services/report.service.js";

export const getReportSummaryController = async (req, res, next) => {
  try {
    const summary = await fetchReportSummary(req.profile, {
      projectId: req.query.projectId,
    });

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
};

export const exportReportController = async (req, res, next) => {
  try {
    const buffer = await exportReportXlsx(req.profile, {
      projectId: req.query.projectId,
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="module3-helpdesk-report.xlsx"'
    );

    res.status(200).send(buffer);
  } catch (error) {
    next(error);
  }
};
