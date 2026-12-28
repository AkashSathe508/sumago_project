import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../../context/useAuth';
import { MODULE_3_ROLES } from '../../../lib/rbac';
import { projectsService } from '../services/projectsService';
import {
  normalizeItemResponse,
  normalizeListResponse,
} from '../utils/responseNormalizers';
import { helpdeskQueryKeys } from './queryKeys';

export function useProjectsQuery({ enabled = true } = {}) {
  const { isAuthorized, user, hasRole } = useAuth();
  const canQuery = Boolean(enabled && isAuthorized && hasRole(MODULE_3_ROLES));

  return useQuery({
    queryKey: helpdeskQueryKeys.projects(user?.id),
    queryFn: async ({ signal }) => {
      const res = await projectsService.listProjects({ signal });
      return normalizeListResponse(res);
    },
    enabled: canQuery,
  });
}

export function useProjectDetailQuery(projectId, { enabled = true } = {}) {
  const { isAuthorized, user, hasRole } = useAuth();
  const canQuery = Boolean(
    enabled && projectId && isAuthorized && hasRole(MODULE_3_ROLES)
  );

  return useQuery({
    queryKey: helpdeskQueryKeys.project(user?.id, projectId),
    queryFn: async ({ signal }) => {
      const res = await projectsService.getProjectById(projectId, { signal });
      return normalizeItemResponse(res);
    },
    enabled: canQuery,
  });
}

export function useProjectMembersQuery(projectId, { enabled = true } = {}) {
  const { isAuthorized, user, hasRole } = useAuth();
  const canQuery = Boolean(
    enabled && projectId && isAuthorized && hasRole(MODULE_3_ROLES)
  );

  return useQuery({
    queryKey: helpdeskQueryKeys.projectMembers(user?.id, projectId),
    queryFn: async ({ signal }) => {
      const res = await projectsService.getProjectMembers(projectId, { signal });
      return normalizeListResponse(res);
    },
    enabled: canQuery,
  });
}

export function useCreateProjectMutation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: async (payload) => {
      const res = await projectsService.createProject(payload);
      return normalizeItemResponse(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.projects(user?.id) });
    },
  });
}

export function useUpdateProjectMutation(projectId) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: async (payload) => {
      const res = await projectsService.updateProject(projectId, payload);
      return normalizeItemResponse(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.projects(user?.id) });
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.project(user?.id, projectId),
      });
    },
  });
}

export function useDeleteProjectMutation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: (projectId) => projectsService.deleteProject(projectId),
    onSuccess: (_data, projectId) => {
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.projects(user?.id) });
      queryClient.removeQueries({
        queryKey: helpdeskQueryKeys.project(user?.id, projectId),
      });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.tasks(user?.id) });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.tickets(user?.id) });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.myWork(user?.id) });
    },
  });
}

export function useAddProjectMemberMutation(projectId) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: (userId) => projectsService.addProjectMember(projectId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.projectMembers(user?.id, projectId),
      });
    },
  });
}

export function useRemoveProjectMemberMutation(projectId) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: (userId) => projectsService.removeProjectMember(projectId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.projectMembers(user?.id, projectId),
      });
    },
  });
}
