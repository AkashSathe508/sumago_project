export const PLATFORM_ROLES = Object.freeze([
  'admin',
  'manager',
  'employee',
  'student',
  'content_writer',
  'guest',
]);

export const MODULE_3_ROLES = Object.freeze(['admin', 'manager', 'employee']);
export const MODULE_3_MANAGEMENT_ROLES = Object.freeze(['admin', 'manager']);

export function isModule3Role(role) {
  return MODULE_3_ROLES.includes(role);
}

export function isModule3ManagerRole(role) {
  return MODULE_3_MANAGEMENT_ROLES.includes(role);
}

export function getRoleLabel(role) {
  const labels = {
    admin: 'Administrator',
    manager: 'Manager',
    employee: 'Employee',
    student: 'Student',
    content_writer: 'Content Writer',
    guest: 'Guest',
  };
  return labels[role] || 'Unassigned';
}

export function getRoleCapabilities(role) {
  const isAdmin = role === 'admin';
  const isManager = role === 'manager';
  const isEmployee = role === 'employee';

  return {
    canAccessModule3: isAdmin || isManager || isEmployee,
    canAccessReports: isAdmin || isManager,
    canViewUsersDirectory: isAdmin || isManager,
    canCreateProject: isAdmin || isManager,
    canManageAnyProject: isAdmin,
    canCreateProjectlessTask: isAdmin,
    canCreateUrgentTask: isAdmin || isManager,
    canAssignUsers: isAdmin || isManager,
    canCompleteParentTask: isAdmin || isManager,
    canDeleteOrRestoreTask: isAdmin || isManager,
    canDeleteSubtask: isAdmin || isManager,
    canSetTicketManualDueAt: isAdmin || isManager,
    canChangeTicketPriority: isAdmin || isManager,
  };
}

/**
 * Prevent open redirects after login by allowing only same-origin relative paths
 * that are not auth-entry loops.
 */
export function sanitizeRedirectPath(candidate, fallback = '/helpdesk') {
  if (typeof candidate !== 'string') return fallback;
  const trimmed = candidate.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback;
  }
  const authPaths = ['/login', '/register', '/verify-otp', '/forgot-password', '/reset-password'];
  if (authPaths.some((p) => trimmed === p || trimmed.startsWith(`${p}?`))) {
    return fallback;
  }
  return trimmed;
}
