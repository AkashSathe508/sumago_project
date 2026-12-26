import { getMyWorkItems } from "../models/myWork.model.js";
import {
  addDaysToDateStr,
  getTodayIST,
} from "./helpdeskReminder.service.js";
import { assertValidUUID } from "../utils/validation.js";

export const fetchMyWork = async (userId, role, referenceDate = null) => {
  const validUserId = assertValidUUID(userId, "user ID");
  const todayIST = referenceDate || getTodayIST();
  const weekEndIST = addDaysToDateStr(todayIST, 7);

  const rows = await getMyWorkItems(validUserId, role, todayIST, weekEndIST);

  const grouped = {
    overdue: [],
    due_today: [],
    due_this_week: [],
  };

  for (const item of rows) {
    if (grouped[item.bucket]) {
      grouped[item.bucket].push(item);
    }
  }

  return {
    timezone: "Asia/Kolkata",
    reference_date: todayIST,
    week_end_date: weekEndIST,
    counts: {
      overdue: grouped.overdue.length,
      due_today: grouped.due_today.length,
      due_this_week: grouped.due_this_week.length,
    },
    data: grouped,
  };
};
