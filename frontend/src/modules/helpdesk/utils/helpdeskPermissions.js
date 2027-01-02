/**
 * Resource-aware Module 3 UI permission helpers.
 * Mirrors backend authorization rules in:
 * - backend/src/utils/authorization.js
 * - backend/src/services/ticket.service.js
 * - backend/src/services/task.service.js
 * - backend/src/controllers/*.controller.js
 *
 * UI checks improve user experience only; Express & PostgreSQL remain authoritative.
 */

export function canAccessProject(profile, project, { isMember = false } = {}) {
  if (!profile || !project) return false;
  if (profile.role === 'admin') return true;
  if (profile.role === 'manager') return project.manager_id === profile.id;
  if (profile.role === 'employee') return Boolean(isMember);
  return false;
}

export function canManageProject(profile, project) {
  if (!profile || !project) return false;
  if (profile.role === 'admin') return true;
  if (profile.role === 'manager') return project.manager_id === profile.id;
  return false;
}

export function canManageProjectMembers(profile, project) {
  return canManageProject(profile, project);
}

export function canAccessTicket(profile, ticket, project = null) {
  if (!profile || !ticket) return false;
  if (profile.role === 'admin') return true;

  if (profile.role === 'manager') {
    if (ticket.raised_by === profile.id || ticket.assigned_to === profile.id) {
      return true;
    }
    if (!ticket.project_id) return false;
    return Boolean(project && project.manager_id === profile.id);
  }

  if (profile.role === 'employee') {
    return ticket.raised_by === profile.id || ticket.assigned_to === profile.id;
  }

  return false;
}

export function canAssignTicket(profile, ticket, project = null) {
  if (!profile || !ticket) return false;
  if (['resolved', 'closed'].includes(ticket.status)) return false;
  if (profile.role === 'admin') return true;
  if (profile.role === 'manager') {
    return Boolean(ticket.project_id && project?.manager_id === profile.id);
  }
  return false;
}

export function canUpdateTicketPriority(profile, ticket, project = null) {
  if (!profile || !ticket) return false;
  if (profile.role === 'admin') return true;
  if (profile.role === 'manager') {
    return Boolean(ticket.project_id && project?.manager_id === profile.id);
  }
  return false;
}

export function getTicketTransitionPermissions(profile, ticket, project = null) {
  if (!profile || !ticket) {
    return {
      canStartOrPauseWork: false,
      canResolve: false,
      canClose: false,
      canReopen: false,
    };
  }

  const isAdmin = profile.role === 'admin';
  const isProjManager =
    profile.role === 'manager' &&
    Boolean(ticket.project_id && project?.manager_id === profile.id);
  const isRaiser = ticket.raised_by === profile.id;
  const isAssignee = ticket.assigned_to === profile.id;

  return {
    canStartOrPauseWork: isAdmin || isAssignee || isProjManager,
    canResolve: isAdmin || isAssignee,
    canClose: isAdmin || isRaiser || isProjManager,
    canReopen:
      isAdmin ||
      isRaiser ||
      (profile.role === 'manager' && (isRaiser || isAssignee)),
  };
}

export function canManageTask(profile, task, project = null) {
  if (!profile || !task) return false;
  if (profile.role === 'admin') return true;
  if (profile.role === 'manager') {
    return Boolean(task.project_id && project?.manager_id === profile.id);
  }
  return false;
}

export function canAccessTask(profile, task, { project = null, isMember = false } = {}) {
  if (!profile || !task) return false;
  if (profile.role === 'admin') return true;

  if (profile.role === 'manager') {
    return Boolean(task.project_id && project?.manager_id === profile.id);
  }

  if (profile.role === 'employee') {
    if (task.assigned_to !== profile.id) return false;
    if (!task.project_id) return true;
    return Boolean(isMember);
  }

  return false;
}

export function canViewTask(
  profile,
  task,
  { project = null, isMember = false, hasAssignedSubtask = false } = {}
) {
  if (canAccessTask(profile, task, { project, isMember })) return true;

  if (profile?.role === 'employee' && task) {
    if (task.project_id && !isMember) return false;
    return Boolean(hasAssignedSubtask);
  }

  return false;
}

export function canCompleteParentTask(profile) {
  return profile?.role === 'admin' || profile?.role === 'manager';
}

export function getSubtaskPermissions(
  profile,
  subtask,
  parentTask,
  { project = null, isMember = false } = {}
) {
  if (!profile || !subtask || !parentTask) {
    return {
      canView: false,
      canEditAll: false,
      canUpdateStatusOnly: false,
      canDelete: false,
    };
  }

  const hasParentAccess = canAccessTask(profile, parentTask, { project, isMember });
  if (hasParentAccess) {
    return {
      canView: true,
      canEditAll: true,
      canUpdateStatusOnly: false,
      canDelete: canManageTask(profile, parentTask, project),
    };
  }

  const isSubtaskAssignee = subtask.assigned_to === profile.id;
  if (isSubtaskAssignee) {
    const projectOk =
      !parentTask.project_id ||
      (profile.role === 'employee'
        ? Boolean(isMember)
        : profile.role === 'manager'
          ? Boolean(project?.manager_id === profile.id)
          : false);

    if (projectOk) {
      return {
        canView: true,
        canEditAll: false,
        canUpdateStatusOnly: true,
        canDelete: false,
      };
    }
  }

  return {
    canView: false,
    canEditAll: false,
    canUpdateStatusOnly: false,
    canDelete: false,
  };
}
