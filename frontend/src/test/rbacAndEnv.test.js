import { describe, expect, it } from 'vitest';
import {
  getRoleCapabilities,
  isModule3ManagerRole,
  isModule3Role,
  sanitizeRedirectPath,
} from '../lib/rbac';
import {
  canAccessProject,
  canAccessTask,
  canAccessTicket,
  canAssignTicket,
  canCompleteParentTask,
  canManageProject,
  canManageTask,
  canViewTask,
  getSubtaskPermissions,
  getTicketTransitionPermissions,
} from '../modules/helpdesk/utils/helpdeskPermissions';

describe('Platform RBAC & Redirect Sanitization', () => {
  it('permits only admin, manager, and employee in Module 3', () => {
    expect(isModule3Role('admin')).toBe(true);
    expect(isModule3Role('manager')).toBe(true);
    expect(isModule3Role('employee')).toBe(true);
    expect(isModule3Role('student')).toBe(false);
    expect(isModule3Role('content_writer')).toBe(false);
    expect(isModule3Role('guest')).toBe(false);

    expect(isModule3ManagerRole('admin')).toBe(true);
    expect(isModule3ManagerRole('manager')).toBe(true);
    expect(isModule3ManagerRole('employee')).toBe(false);
  });

  it('derives accurate capabilities per role', () => {
    const adminCaps = getRoleCapabilities('admin');
    const managerCaps = getRoleCapabilities('manager');
    const employeeCaps = getRoleCapabilities('employee');

    expect(adminCaps.canCreateProjectlessTask).toBe(true);
    expect(managerCaps.canCreateProjectlessTask).toBe(false);
    expect(managerCaps.canAccessReports).toBe(true);
    expect(employeeCaps.canAccessModule3).toBe(true);
    expect(employeeCaps.canAccessReports).toBe(false);
    expect(employeeCaps.canCreateProject).toBe(false);
    expect(employeeCaps.canCompleteParentTask).toBe(false);
    expect(employeeCaps.canDeleteOrRestoreTask).toBe(false);
    expect(employeeCaps.canAssignUsers).toBe(false);
  });

  it('prevents open redirects and auth loops in sanitizeRedirectPath', () => {
    expect(sanitizeRedirectPath('/helpdesk/tickets/123')).toBe('/helpdesk/tickets/123');
    expect(sanitizeRedirectPath('https://evil.example.com')).toBe('/helpdesk');
    expect(sanitizeRedirectPath('//evil.example.com')).toBe('/helpdesk');
    expect(sanitizeRedirectPath('/\\evil')).toBe('/helpdesk');
    expect(sanitizeRedirectPath('/login')).toBe('/helpdesk');
    expect(sanitizeRedirectPath('/register?next=1')).toBe('/helpdesk');
  });
});

describe('Module 3 Resource-Aware Permissions', () => {
  const admin = { id: 'adm-1', role: 'admin' };
  const manager1 = { id: 'mgr-1', role: 'manager' };
  const manager2 = { id: 'mgr-2', role: 'manager' };
  const emp1 = { id: 'emp-1', role: 'employee' };
  const emp2 = { id: 'emp-2', role: 'employee' };

  const project1 = { id: 'proj-1', manager_id: manager1.id };

  it('enforces project ownership and membership', () => {
    expect(canManageProject(admin, project1)).toBe(true);
    expect(canManageProject(manager1, project1)).toBe(true);
    expect(canManageProject(manager2, project1)).toBe(false);
    expect(canManageProject(emp1, project1)).toBe(false);

    expect(canAccessProject(emp1, project1, { isMember: true })).toBe(true);
    expect(canAccessProject(emp2, project1, { isMember: false })).toBe(false);
  });

  it('enforces ticket access, assignment, and status transitions', () => {
    const ticket = {
      id: 'tkt-1',
      project_id: project1.id,
      raised_by: emp1.id,
      assigned_to: emp2.id,
      status: 'in_progress',
    };

    expect(canAccessTicket(manager1, ticket, project1)).toBe(true);
    expect(canAccessTicket(manager2, ticket, project1)).toBe(false);
    expect(canAccessTicket(emp1, ticket, project1)).toBe(true);
    expect(canAccessTicket(emp2, ticket, project1)).toBe(true);

    expect(canAssignTicket(manager1, ticket, project1)).toBe(true);
    expect(canAssignTicket(emp1, ticket, project1)).toBe(false);
    expect(
      canAssignTicket(admin, { ...ticket, status: 'resolved' }, project1)
    ).toBe(false);

    const emp1Perms = getTicketTransitionPermissions(emp1, ticket, project1);
    const emp2Perms = getTicketTransitionPermissions(emp2, ticket, project1);
    expect(emp1Perms.canResolve).toBe(false);
    expect(emp1Perms.canClose).toBe(true);
    expect(emp1Perms.canReopen).toBe(true);
    expect(emp2Perms.canResolve).toBe(true);
    expect(emp2Perms.canClose).toBe(false);
  });

  it('enforces task and subtask-only assignee permissions', () => {
    const task = {
      id: 'task-1',
      project_id: project1.id,
      assigned_to: emp1.id,
    };
    const subtask = {
      id: 'sub-1',
      task_id: task.id,
      assigned_to: emp2.id,
    };

    expect(canCompleteParentTask(manager1)).toBe(true);
    expect(canCompleteParentTask(emp1)).toBe(false);
    expect(canManageTask(manager1, task, project1)).toBe(true);
    expect(canManageTask(emp1, task, project1)).toBe(false);

    expect(canAccessTask(emp1, task, { project: project1, isMember: true })).toBe(true);
    expect(canAccessTask(emp2, task, { project: project1, isMember: true })).toBe(false);
    expect(
      canViewTask(emp2, task, {
        project: project1,
        isMember: true,
        hasAssignedSubtask: true,
      })
    ).toBe(true);

    const subAssigneePerms = getSubtaskPermissions(emp2, subtask, task, {
      project: project1,
      isMember: true,
    });
    expect(subAssigneePerms).toEqual({
      canView: true,
      canEditAll: false,
      canUpdateStatusOnly: true,
      canDelete: false,
    });
  });
});
