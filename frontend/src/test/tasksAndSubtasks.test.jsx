import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FIXTURE_PROJECT_MEMBERS,
  FIXTURE_PROJECTS,
  FIXTURE_SUBTASKS,
  FIXTURE_TASKS,
  TEST_PROFILES,
} from './fixtures/helpdeskFixtures';

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  resolveCurrentUserProfile: vi.fn(),
  listTasks: vi.fn(),
  getTaskById: vi.fn(),
  getTaskHistory: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  updateTaskStatus: vi.fn(),
  assignTask: vi.fn(),
  deleteTask: vi.fn(),
  restoreTask: vi.fn(),
  listSubtasks: vi.fn(),
  createSubtask: vi.fn(),
  updateSubtask: vi.fn(),
  deleteSubtask: vi.fn(),
  listProjects: vi.fn(),
  getProjectById: vi.fn(),
  getProjectMembers: vi.fn(),
}));

vi.mock('../lib/supabaseClient', () => ({
  isSupabaseConfigured: true,
  supabase: {
    auth: {
      getSession: mocks.getSession,
      onAuthStateChange: mocks.onAuthStateChange,
      signOut: vi.fn().mockResolvedValue({}),
    },
  },
  getSupabaseAccessToken: vi.fn().mockResolvedValue('tok'),
  refreshSupabaseAccessToken: vi.fn().mockResolvedValue(null),
}));

vi.mock('../lib/profileProvider', () => ({
  resolveCurrentUserProfile: mocks.resolveCurrentUserProfile,
}));

vi.mock('../modules/helpdesk/services/tasksService', () => ({
  tasksService: {
    listTasks: mocks.listTasks,
    getTaskById: mocks.getTaskById,
    getTaskHistory: mocks.getTaskHistory,
    createTask: mocks.createTask,
    updateTask: mocks.updateTask,
    updateTaskStatus: mocks.updateTaskStatus,
    assignTask: mocks.assignTask,
    deleteTask: mocks.deleteTask,
    restoreTask: mocks.restoreTask,
  },
  subtasksService: {
    listSubtasks: mocks.listSubtasks,
    createSubtask: mocks.createSubtask,
    updateSubtask: mocks.updateSubtask,
    deleteSubtask: mocks.deleteSubtask,
  },
}));

vi.mock('../modules/helpdesk/services/projectsService', () => ({
  projectsService: {
    listProjects: mocks.listProjects,
    getProjectById: mocks.getProjectById,
    getProjectMembers: mocks.getProjectMembers,
  },
}));

vi.mock('../modules/helpdesk/services/attachmentsService', () => ({
  attachmentsService: {
    listTaskAttachments: vi.fn().mockResolvedValue({ data: [] }),
    uploadTaskAttachment: vi.fn(),
    addTaskLink: vi.fn(),
    getAttachmentDownloadUrl: vi.fn(),
  },
}));

import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { TasksListPage } from '../modules/helpdesk/pages/TasksListPage';
import { TaskDetailPage } from '../modules/helpdesk/pages/TaskDetailPage';

function renderTasks(initialPath, profile = TEST_PROFILES.manager) {
  mocks.getSession.mockResolvedValue({
    data: { session: { access_token: 'tok', user: { id: profile.id, email: profile.email } } },
    error: null,
  });
  mocks.resolveCurrentUserProfile.mockResolvedValue({
    status: 'resolved',
    profile,
  });

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={[initialPath]}>
            <Routes>
              <Route path="/helpdesk/tasks" element={<TasksListPage />} />
              <Route path="/helpdesk/tasks/:id" element={<TaskDetailPage />} />
            </Routes>
          </MemoryRouter>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('Task & Subtask Management Workflows', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.onAuthStateChange.mockImplementation(() => ({
      data: { subscription: { unsubscribe: vi.fn() } },
    }));
    mocks.listTasks.mockResolvedValue({ data: FIXTURE_TASKS });
    mocks.getTaskById.mockResolvedValue({ data: FIXTURE_TASKS[0] });
    mocks.getTaskHistory.mockResolvedValue({
      data: [
        {
          id: 'th-1',
          action: 'status_changed',
          old_value: 'todo',
          new_value: 'in_progress',
          changed_by_name: TEST_PROFILES.employee.full_name,
          created_at: '2026-12-21T10:00:00Z',
        },
      ],
    });
    mocks.listProjects.mockResolvedValue({ data: FIXTURE_PROJECTS });
    mocks.getProjectById.mockResolvedValue({ data: FIXTURE_PROJECTS[0] });
    mocks.getProjectMembers.mockResolvedValue({ data: FIXTURE_PROJECT_MEMBERS });
    mocks.listSubtasks.mockResolvedValue({ data: FIXTURE_SUBTASKS });
    mocks.createTask.mockResolvedValue({
      data: {
        ...FIXTURE_TASKS[0],
        id: 'task-new',
        title: 'Validate email webhook',
      },
    });
    mocks.deleteTask.mockResolvedValue({ data: { deleted: true } });
    mocks.restoreTask.mockResolvedValue({ data: FIXTURE_TASKS[0] });
    mocks.createSubtask.mockResolvedValue({
      data: {
        id: 'sub-99',
        task_id: FIXTURE_TASKS[0].id,
        title: 'Add retry test',
        status: 'todo',
      },
    });
    mocks.updateSubtask.mockResolvedValue({
      data: { ...FIXTURE_SUBTASKS[1], status: 'completed' },
    });
    mocks.deleteSubtask.mockResolvedValue({ data: { deleted: true } });
  });

  it('prevents employees from selecting assignee/urgent/completed on task creation and omits assigned_to from payload', async () => {
    const user = userEvent.setup();
    renderTasks('/helpdesk/tasks', TEST_PROFILES.employee);

    expect(
      await screen.findByText(
        'Implement ticket SLA countdown badge',
        {},
        { timeout: 3000 }
      )
    ).toBeInTheDocument();

    // Employees do not see Deleted Tasks & Restoration tab or task delete buttons
    expect(
      screen.queryByRole('tab', { name: /deleted tasks & restoration/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /delete implement ticket/i })
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /new task/i }));
    expect(
      screen.getByText(/automatically assigned to your account/i)
    ).toBeInTheDocument();

    await user.selectOptions(
      screen.getByLabelText(/^project/i),
      FIXTURE_PROJECTS[0].id
    );
    await user.type(screen.getByLabelText(/task title/i), 'Validate email webhook');
    await user.click(screen.getByRole('button', { name: /create task/i }));

    await waitFor(() => {
      expect(mocks.createTask).toHaveBeenCalledTimes(1);
    });
    const sentPayload = mocks.createTask.mock.calls[0][0];
    expect(sentPayload.title).toBe('Validate email webhook');
    expect(sentPayload).not.toHaveProperty('assigned_to');
  });

  it('allows managers to delete tasks and use the Restoration tab with UUID while noting missing deleted-list endpoint', async () => {
    const user = userEvent.setup();
    renderTasks('/helpdesk/tasks', TEST_PROFILES.manager);

    await screen.findByText(
      'Implement ticket SLA countdown badge',
      {},
      { timeout: 3000 }
    );

    // Delete task
    await user.click(
      screen.getByRole('button', {
        name: /delete implement ticket sla countdown badge/i,
      })
    );
    await user.click(screen.getByRole('button', { name: /^delete task$/i }));
    await waitFor(() => {
      expect(mocks.deleteTask).toHaveBeenCalledWith(FIXTURE_TASKS[0].id);
    });

    // Switch to Deleted Tasks & Restoration tab
    await user.click(
      screen.getByRole('tab', { name: /deleted tasks & restoration/i })
    );
    expect(
      screen.getByText(/deleted task listing awaits backend endpoint/i)
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText(/soft-deleted task id/i),
      FIXTURE_TASKS[0].id
    );
    await user.click(screen.getByRole('button', { name: /restore task/i }));

    await waitFor(() => {
      expect(mocks.restoreTask).toHaveBeenCalledWith(FIXTURE_TASKS[0].id);
    });
  });

  it('supports full subtask CRUD for managers on Task Detail', async () => {
    const user = userEvent.setup();
    renderTasks(`/helpdesk/tasks/${FIXTURE_TASKS[0].id}`, TEST_PROFILES.manager);

    expect(
      await screen.findByText(
        'Implement ticket SLA countdown badge',
        {},
        { timeout: 3000 }
      )
    ).toBeInTheDocument();
    expect(
      await screen.findByText('Subtasks (1/2)', {}, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(screen.getByText('Format IST deadline helper')).toBeInTheDocument();

    // Add subtask
    await user.click(screen.getByRole('button', { name: /add subtask/i }));
    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText(/subtask title/i), 'Add retry test');
    await user.click(within(dialog).getByRole('button', { name: /^add subtask$/i }));
    await waitFor(() => {
      expect(mocks.createSubtask).toHaveBeenCalledWith(
        FIXTURE_TASKS[0].id,
        expect.objectContaining({ title: 'Add retry test' })
      );
    });

    // Delete subtask with confirmation
    await user.click(
      screen.getByRole('button', { name: /delete format ist deadline helper/i })
    );
    await user.click(screen.getByRole('button', { name: /^delete subtask$/i }));
    await waitFor(() => {
      expect(mocks.deleteSubtask).toHaveBeenCalledWith(FIXTURE_SUBTASKS[0].id);
    });
  });

  it('enforces subtask-only status-only access without calling restricted parent history for member subtask assignee', async () => {
    const user = userEvent.setup();
    // peerEmployee is a project member (FIXTURE_PROJECTS[0]), NOT parent assignee, ONLY assigned to subtask sub-2222
    mocks.listSubtasks.mockResolvedValue({ data: [FIXTURE_SUBTASKS[1]] });

    renderTasks(
      `/helpdesk/tasks/${FIXTURE_TASKS[0].id}`,
      TEST_PROFILES.peerEmployee
    );

    expect(
      await screen.findByText(
        /you have subtask-only access on this task/i,
        {},
        { timeout: 3000 }
      )
    ).toBeInTheDocument();
    expect(mocks.getTaskHistory).not.toHaveBeenCalled();
    expect(
      await screen.findByText(/status update only/i, {}, { timeout: 3000 })
    ).toBeInTheDocument();

    const statusSelect = screen.getByLabelText(
      /status for wire overdue tone classes/i
    );
    await user.selectOptions(statusSelect, 'completed');

    await waitFor(() => {
      expect(mocks.updateSubtask).toHaveBeenCalledWith(FIXTURE_SUBTASKS[1].id, {
        status: 'completed',
      });
    });
  });
});
