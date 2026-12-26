import {
  startTimer,
  stopTimer,
  createManualTimeLog,
  getTimeLogsByTaskId,
} from "../models/timeLog.model.js";
import {
  assertValidUUID,
  createHttpError,
  parseStrictTimestamp,
} from "../utils/validation.js";

export const VALID_TIMER_ACTIONS = ["start", "stop"];

export const validateManualTimeLogPayload = (payload) => {
  const { minutes, start_time, end_time } = payload || {};

  const hasStart = start_time !== undefined && start_time !== null;
  const hasEnd = end_time !== undefined && end_time !== null;

  if (hasStart !== hasEnd) {
    throw createHttpError(
      400,
      "Both start_time and end_time are required when specifying a time range"
    );
  }

  if (hasStart && hasEnd) {
    const parsedStart = parseStrictTimestamp(start_time, "start_time");
    const parsedEnd = parseStrictTimestamp(end_time, "end_time");
    const diffMs = Date.parse(parsedEnd) - Date.parse(parsedStart);

    if (diffMs <= 0) {
      throw createHttpError(400, "end_time must be after start_time");
    }

    let resolvedMinutes = Number((diffMs / 60000).toFixed(2));
    if (minutes !== undefined && minutes !== null) {
      if (typeof minutes !== "number" || !Number.isFinite(minutes) || minutes <= 0) {
        throw createHttpError(400, "minutes must be a positive number");
      }
      resolvedMinutes = Number(minutes.toFixed(2));
    }

    return {
      start_time: parsedStart,
      end_time: parsedEnd,
      minutes: resolvedMinutes,
    };
  }

  if (typeof minutes !== "number" || !Number.isFinite(minutes) || minutes <= 0) {
    throw createHttpError(400, "minutes must be a positive number");
  }

  return {
    start_time: null,
    end_time: null,
    minutes: Number(minutes.toFixed(2)),
  };
};

export const handleTaskTimer = async (taskId, userId, action) => {
  const validTaskId = assertValidUUID(taskId, "task ID");
  const validUserId = assertValidUUID(userId, "user ID");

  if (!VALID_TIMER_ACTIONS.includes(action)) {
    throw createHttpError(400, "Invalid timer action. Use start or stop");
  }

  if (action === "start") {
    return await startTimer(validTaskId, validUserId);
  }

  const stopped = await stopTimer(validTaskId, validUserId);
  if (!stopped) {
    throw createHttpError(404, "No running timer found for this task");
  }

  return stopped;
};

export const addManualTimeLog = async (taskId, userId, payload) => {
  const validTaskId = assertValidUUID(taskId, "task ID");
  const validUserId = assertValidUUID(userId, "user ID");

  const normalized = validateManualTimeLogPayload(payload);

  return await createManualTimeLog({
    task_id: validTaskId,
    user_id: validUserId,
    ...normalized,
  });
};

export const fetchTaskTimeLogs = async (taskId) => {
  const validTaskId = assertValidUUID(taskId, "task ID");
  const logs = await getTimeLogsByTaskId(validTaskId);

  const totalMinutes = logs.reduce(
    (sum, log) => sum + (log.minutes !== null ? Number(log.minutes) : 0),
    0
  );

  return {
    logs,
    total_minutes: Number(totalMinutes.toFixed(2)),
    actual_hours: Number((totalMinutes / 60).toFixed(2)),
  };
};
