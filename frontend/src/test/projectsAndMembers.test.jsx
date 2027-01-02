import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FIXTURE_PROJECT_MEMBERS,
  FIXTURE_PROJECTS,
  FIXTURE_TASKS,
  TEST_PROFILES,
} from './fixtures/helpdeskFixtures';

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  resolveCurrentUserProfile: vi.fn(),
  listProjects: vi.fn(),
  getProjectById: vi.fn(),
  createProject: vi.fn(),
  updateProject: vi.fn(),
  deleteProject: vi.fn(),
  getProjectMembers: vi.fn(),
  removeProjectMember: vi.fn(),
  listTasks: vi.fn(),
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

vi.mock('../modules/helpdesk/services/projectsService', () => ({
  projectsService: {
    listProjects: mocks.listProjects,
    getProjectById: mocks.getProjectById,
    createProject: mocks.createProject,
    updateProject: mocks.updateProject,
    deleteProject: mocks.deleteProject,
    getProjectMembers: mocks.getProjectMembers,
    removeProjectMember: mocks.removeProjectMember,
  },
}));

vi.mock('../modules/helpdesk/services/tasksService', () => ({
  tasksService: {
    listTasks: mocks.listTasks,
  },
  subtasksService: {},
}));

import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { ProjectsListPage } from '../modules/helpdesk/pages/ProjectsListPage';
import { ProjectDetailPage } from '../modules/helpdesk/pages/ProjectDetailPage';

function renderProjects(initialPath, profile = TEST_PROFILES.manager) {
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
              <Route path="/helpdesk/projects" element={<ProjectsListPage />} />
              <Route path="/helpdesk/projects/:id" element={<ProjectDetailPage />} />
            </Routes>
          </MemoryRouter>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('Project & Project Member Management', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.onAuthStateChange.mockImplementation(() => ({
      data: { subscription: { unsubscribe: vi.fn() } },
    }));
    mocks.listProjects.mockResolvedValue({ data: FIXTURE_PROJECTS });
    mocks.getProjectById.mockResolvedValue({ data: FIXTURE_PROJECTS[0] });
    mocks.getProjectMembers.mockResolvedValue({ data: FIXTURE_PROJECT_MEMBERS });
    mocks.listTasks.mockResolvedValue({ data: FIXTURE_TASKS });
    mocks.createProject.mockResolvedValue({
      data: {
        ...FIXTURE_PROJECTS[0],
        id: 'proj-new',
        project_name: 'Analytics Expansion',
      },
    });
    mocks.deleteProject.mockResolvedValue({ data: { deleted: true } });
    mocks.removeProjectMember.mockResolvedValue({ data: { removed: true } });
  });

  it('allows managers to create with date validation and soft-delete owned projects', async () => {
    const user = userEvent.setup();
    renderProjects('/helpdesk/projects', TEST_PROFILES.manager);

    expect(
      await screen.findByText('Unified Platform Rollout', {}, { timeout: 3000 })
    ).toBeInTheDocument();

    // Open New Project modal and test invalid date range
    await user.click(screen.getByRole('button', { name: /new project/i }));
    await user.type(screen.getByLabelText(/project name/i), 'Analytics Expansion');
    await user.type(screen.getByLabelText(/start date/i), '2026-12-20');
    await user.type(screen.getByLabelText(/end date/i), '2026-12-10');
    await user.click(screen.getByRole('button', { name: /create project/i }));

    expect(
      await screen.findByText(/end date cannot be before start date/i)
    ).toBeInTheDocument();
    expect(mocks.createProject).not.toHaveBeenCalled();

    // Fix date and submit
    const endDateInput = screen.getByLabelText(/end date/i);
    await user.clear(endDateInput);
    await user.type(endDateInput, '2026-12-30');
    await user.click(screen.getByRole('button', { name: /create project/i }));

    await waitFor(() => {
      expect(mocks.createProject).toHaveBeenCalledWith(
        expect.objectContaining({
          project_name: 'Analytics Expansion',
          start_date: '2026-12-20',
          end_date: '2026-12-30',
        })
      );
    });

    // Soft-delete owned project with confirmation
    await user.click(
      screen.getByRole('button', { name: /delete unified platform rollout/i })
    );
    await user.click(screen.getByRole('button', { name: /^delete project$/i }));

    await waitFor(() => {
      expect(mocks.deleteProject).toHaveBeenCalledWith(FIXTURE_PROJECTS[0].id);
    });
  });

  it('hides project creation and deletion controls from employees', async () => {
    renderProjects('/helpdesk/projects', TEST_PROFILES.employee);

    expect(
      await screen.findByText('Unified Platform Rollout', {}, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /new project/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /delete unified platform rollout/i })
    ).not.toBeInTheDocument();
  });

  it('renders project detail, member removal, disabled add-member directory notice, and associated tasks', async () => {
    const user = userEvent.setup();
    renderProjects(
      `/helpdesk/projects/${FIXTURE_PROJECTS[0].id}`,
      TEST_PROFILES.manager
    );

    expect(
      await screen.findByText('Unified Platform Rollout', {}, { timeout: 3000 })
    ).toBeInTheDocument();
    expect(
      await screen.findByText(TEST_PROFILES.employee.full_name, {}, { timeout: 3000 })
    ).toBeInTheDocument();

    // Switch to Tasks tab to verify associated project tasks
    await user.click(screen.getByRole('tab', { name: /tasks/i }));
    expect(
      await screen.findByText(
        'Implement ticket SLA countdown badge',
        {},
        { timeout: 3000 }
      )
    ).toBeInTheDocument();

    // Return to Members tab
    await user.click(screen.getByRole('tab', { name: /members/i }));

    // Add Member button is intentionally disabled while user directory endpoint is pending
    const addBtn = screen.getByRole('button', { name: /add member/i });
    expect(addBtn).toBeDisabled();
    expect(screen.getByText(/GET \/api\/helpdesk\/users/i)).toBeInTheDocument();

    // Remove first member with confirmation
    const removeButtons = screen.getAllByRole('button', { name: /^remove$/i });
    await user.click(removeButtons[0]);
    await user.click(
      screen.getByRole('button', { name: /remove member/i })
    );

    await waitFor(() => {
      expect(mocks.removeProjectMember).toHaveBeenCalledWith(
        FIXTURE_PROJECTS[0].id,
        TEST_PROFILES.employee.id
      );
    });
  });
});
