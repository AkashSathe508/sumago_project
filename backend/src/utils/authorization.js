import pool from "../config/db.js";
import { MODULE_3_ROLES } from "../middleware/role.middleware.js";
import { hasAssignedSubtask } from "../models/subtask.model.js";
import { isProjectManager, isProjectMember } from "../services/project.service.js";
import { assertValidUUID, createHttpError } from "./validation.js";

/**
 * Check whether the authenticated profile can access a project.
 */
export const canAccessProject = async (project, profile) => {
  if (!project || !profile) return false;
  if (profile.role === "admin") return true;
  if (profile.role === "manager") {
    return project.manager_id === profile.id;
  }
  if (profile.role === "employee") {
    return await isProjectMember(project.id, profile.id);
  }
  return false;
};

/**
 * Check whether the authenticated profile can access a task.
 */
export const canAccessTask = async (task, profile) => {
  if (!task || !profile) return false;
  if (profile.role === "admin") return true;

  if (profile.role === "manager") {
    if (!task.project_id) return false;
    return await isProjectManager(task.project_id, profile.id);
  }

  if (profile.role === "employee") {
    if (task.assigned_to !== profile.id) return false;
    if (!task.project_id) return true;
    return await isProjectMember(task.project_id, profile.id);
  }

  return false;
};

/**
 * Check whether the authenticated profile can view a task (includes subtask assignees).
 */
export const canViewTask = async (task, profile) => {
  if (await canAccessTask(task, profile)) return true;

  if (profile?.role === "employee" && task) {
    if (task.project_id && !(await isProjectMember(task.project_id, profile.id))) {
      return false;
    }
    return await hasAssignedSubtask(task.id, profile.id);
  }

  return false;
};

/**
 * Determine subtask update permissions for a user.
 * Returns { allowed, statusOnly } so subtask-only assignees can update status only.
 */
export const canUpdateSubtask = async (subtask, parentTask, profile) => {
  if (!subtask || !parentTask || !profile) {
    return { allowed: false, statusOnly: false };
  }

  if (await canAccessTask(parentTask, profile)) {
    return { allowed: true, statusOnly: false };
  }

  if (subtask.assigned_to === profile.id) {
    if (parentTask.project_id) {
      const hasProjectAccess =
        profile.role === "employee"
          ? await isProjectMember(parentTask.project_id, profile.id)
          : profile.role === "manager"
          ? await isProjectManager(parentTask.project_id, profile.id)
          : false;
      if (!hasProjectAccess) {
        return { allowed: false, statusOnly: false };
      }
    }
    return { allowed: true, statusOnly: true };
  }

  return { allowed: false, statusOnly: false };
};

/**
 * Check whether the authenticated profile can manage (assign/delete/restore) a task.
 */
export const canManageTask = async (task, profile) => {
  if (!task || !profile) return false;
  if (profile.role === "admin") return true;

  if (profile.role === "manager") {
    if (!task.project_id) return false;
    return await isProjectManager(task.project_id, profile.id);
  }

  return false;
};

/**
 * Check whether the authenticated profile can access a ticket.
 */
export const canAccessTicket = async (ticket, profile) => {
  if (!ticket || !profile) return false;
  if (profile.role === "admin") return true;

  if (profile.role === "manager") {
    if (ticket.raised_by === profile.id || ticket.assigned_to === profile.id) {
      return true;
    }
    if (!ticket.project_id) return false;
    return await isProjectManager(ticket.project_id, profile.id);
  }

  if (profile.role === "employee") {
    return ticket.raised_by === profile.id || ticket.assigned_to === profile.id;
  }

  return false;
};

/**
 * Validate that an assignee profile exists, holds a Module 3 role,
 * and belongs to the target project (if a project is specified).
 */
export const verifyAssigneeEligibility = async (userId, project = null) => {
  const validUserId = assertValidUUID(userId, "assignee user ID");

  const result = await pool.query(
    `SELECT id, full_name, email, role
     FROM public.profiles
     WHERE id = $1::UUID`,
    [validUserId]
  );

  if (result.rows.length === 0) {
    throw createHttpError(404, "Assignee user profile not found");
  }

  const assignee = result.rows[0];

  if (!MODULE_3_ROLES.includes(assignee.role)) {
    throw createHttpError(
      400,
      "Assignee must have an admin, manager, or employee role"
    );
  }

  if (project) {
    if (assignee.role === "employee") {
      const isMember = await isProjectMember(project.id, assignee.id);
      if (!isMember) {
        throw createHttpError(
          400,
          "Assignee employee is not a member of this project"
        );
      }
    } else if (assignee.role === "manager" && project.manager_id !== assignee.id) {
      throw createHttpError(
        400,
        "Assignee manager does not manage this project"
      );
    }
  }

  return assignee;
};

/**
 * Validate that a user profile exists and holds a specific role (e.g., manager/admin).
 */
export const verifyProfileWithRoles = async (
  userId,
  allowedRoles = MODULE_3_ROLES,
  label = "user ID"
) => {
  const validUserId = assertValidUUID(userId, label);

  const result = await pool.query(
    `SELECT id, full_name, email, role
     FROM public.profiles
     WHERE id = $1::UUID`,
    [validUserId]
  );

  if (result.rows.length === 0) {
    throw createHttpError(404, `Profile not found for ${label}`);
  }

  const profile = result.rows[0];
  if (!allowedRoles.includes(profile.role)) {
    throw createHttpError(
      400,
      `User must have one of the following roles: ${allowedRoles.join(", ")}`
    );
  }

  return profile;
};
