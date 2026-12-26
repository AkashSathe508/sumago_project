import * as xlsx from "xlsx";
import { getReportSummaryData } from "../models/report.model.js";
import { fetchProjectById } from "./project.service.js";
import { getTodayIST } from "./helpdeskReminder.service.js";
import { assertValidUUID, createHttpError } from "../utils/validation.js";

export const fetchReportSummary = async (profile, { projectId = null } = {}) => {
  if (!["admin", "manager"].includes(profile?.role)) {
    throw createHttpError(403, "Only admins and managers can access reports");
  }

  let validProjectId = null;
  if (projectId !== undefined && projectId !== null && projectId !== "") {
    validProjectId = assertValidUUID(projectId, "project ID");
    const project = await fetchProjectById(validProjectId);
    if (profile.role === "manager" && project.manager_id !== profile.id) {
      throw createHttpError(403, "You can only view reports for projects you manage");
    }
  }

  return await getReportSummaryData({
    userId: profile.id,
    role: profile.role,
    projectId: validProjectId,
    todayIST: getTodayIST(),
  });
};

export const buildReportWorkbookBuffer = (summary) => {
  const wb = xlsx.utils.book_new();

  const summaryRows = [
    { Metric: "Reference Date (IST)", Value: summary.reference_date },
    { Metric: "Total Tickets", Value: summary.tickets.total },
    { Metric: "Open Tickets", Value: summary.tickets.open },
    { Metric: "Closed/Resolved Tickets", Value: summary.tickets.closed },
    { Metric: "Overdue Tickets", Value: summary.tickets.overdue },
    { Metric: "Overdue Tasks", Value: summary.overdue_tasks.count },
  ];
  xlsx.utils.book_append_sheet(
    wb,
    xlsx.utils.json_to_sheet(summaryRows),
    "Summary"
  );

  const overdueRows =
    summary.overdue_tasks.items.length > 0
      ? summary.overdue_tasks.items.map((t) => ({
          TaskID: t.id,
          Title: t.title,
          Project: t.project_name || "No Project",
          Assignee: t.assigned_to_name || "Unassigned",
          Priority: t.priority,
          Status: t.status,
          DueDate: t.due_date,
        }))
      : [{ Message: "No overdue tasks" }];
  xlsx.utils.book_append_sheet(
    wb,
    xlsx.utils.json_to_sheet(overdueRows),
    "Overdue Tasks"
  );

  const personRows =
    summary.hours_by_person.length > 0
      ? summary.hours_by_person.map((p) => ({
          UserID: p.user_id,
          Name: p.full_name,
          Email: p.email,
          Role: p.role,
          TotalMinutes: p.total_minutes,
          TotalHours: p.total_hours,
        }))
      : [{ Message: "No logged hours" }];
  xlsx.utils.book_append_sheet(
    wb,
    xlsx.utils.json_to_sheet(personRows),
    "Hours By Person"
  );

  const projectRows =
    summary.hours_by_project.length > 0
      ? summary.hours_by_project.map((pr) => ({
          ProjectID: pr.project_id || "",
          ProjectName: pr.project_name,
          TotalMinutes: pr.total_minutes,
          TotalHours: pr.total_hours,
        }))
      : [{ Message: "No logged project hours" }];
  xlsx.utils.book_append_sheet(
    wb,
    xlsx.utils.json_to_sheet(projectRows),
    "Hours By Project"
  );

  return xlsx.write(wb, { type: "buffer", bookType: "xlsx" });
};

export const exportReportXlsx = async (profile, options = {}) => {
  const summary = await fetchReportSummary(profile, options);
  return buildReportWorkbookBuffer(summary);
};
