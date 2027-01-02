import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../../context/useAuth';
import { MODULE_3_ROLES } from '../../../lib/rbac';
import { subtasksService, tasksService } from '../services/tasksService';
import {
  normalizeItemResponse,
  normalizeListResponse,
} from '../utils/responseNormalizers';
import { helpdeskQueryKeys } from './queryKeys';

export function useTasksQuery({ enabled = true } = {}) {
  const { isAuthorized, user, hasRole } = useAuth();
  const canQuery = Boolean(enabled && isAuthorized && hasRole(MODULE_3_ROLES));

  return useQuery({
    queryKey: helpdeskQueryKeys.tasks(user?.id),
    queryFn: async ({ signal }) => {
      const res = await tasksService.listTasks({ signal });
      return normalizeListResponse(res);
    },
    enabled: canQuery,
  });
}

export function useTaskDetailQuery(taskId, { enabled = true } = {}) {
  const { isAuthorized, user, hasRole } = useAuth();
  const canQuery = Boolean(
    enabled && taskId && isAuthorized && hasRole(MODULE_3_ROLES)
  );

  return useQuery({
    queryKey: helpdeskQueryKeys.task(user?.id, taskId),
    queryFn: async ({ signal }) => {
      const res = await tasksService.getTaskById(taskId, { signal });
      return normalizeItemResponse(res);
    },
    enabled: canQuery,
  });
}

export function useTaskHistoryQuery(taskId, { enabled = true } = {}) {
  const { isAuthorized, user, hasRole } = useAuth();
  const canQuery = Boolean(
    enabled && taskId && isAuthorized && hasRole(MODULE_3_ROLES)
  );

  return useQuery({
    queryKey: helpdeskQueryKeys.taskHistory(user?.id, taskId),
    queryFn: async ({ signal }) => {
      const res = await tasksService.getTaskHistory(taskId, { signal });
      return normalizeListResponse(res);
    },
    enabled: canQuery,
  });
}

export function useCreateTaskMutation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: async (payload) => {
      const res = await tasksService.createTask(payload);
      return normalizeItemResponse(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.tasks(user?.id) });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.projects(user?.id) });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.myWork(user?.id) });
    },
  });
}

export function useUpdateTaskMutation(taskId) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: async (payload) => {
      const res = await tasksService.updateTask(taskId, payload);
      return normalizeItemResponse(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.tasks(user?.id) });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.task(user?.id, taskId) });
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.taskHistory(user?.id, taskId),
      });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.projects(user?.id) });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.myWork(user?.id) });
    },
  });
}

export function useAssignTaskMutation(taskId) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: async (assignedTo) => {
      const res = await tasksService.assignTask(taskId, assignedTo);
      return normalizeItemResponse(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.tasks(user?.id) });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.task(user?.id, taskId) });
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.taskHistory(user?.id, taskId),
      });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.myWork(user?.id) });
    },
  });
}

export function useUpdateTaskStatusMutation(taskId) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: async (status) => {
      const res = await tasksService.updateTaskStatus(taskId, status);
      return normalizeItemResponse(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.tasks(user?.id) });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.task(user?.id, taskId) });
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.taskHistory(user?.id, taskId),
      });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.projects(user?.id) });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.myWork(user?.id) });
    },
  });
}

export function useDeleteTaskMutation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: (taskId) => tasksService.deleteTask(taskId),
    onSuccess: (_data, taskId) => {
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.tasks(user?.id) });
      queryClient.removeQueries({ queryKey: helpdeskQueryKeys.task(user?.id, taskId) });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.projects(user?.id) });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.myWork(user?.id) });
    },
  });
}

export function useRestoreTaskMutation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: (taskId) => tasksService.restoreTask(taskId),
    onSuccess: (_data, taskId) => {
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.tasks(user?.id) });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.task(user?.id, taskId) });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.projects(user?.id) });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.myWork(user?.id) });
    },
  });
}

export function useSubtasksQuery(taskId, { enabled = true } = {}) {
  const { isAuthorized, user, hasRole } = useAuth();
  const canQuery = Boolean(
    enabled && taskId && isAuthorized && hasRole(MODULE_3_ROLES)
  );

  return useQuery({
    queryKey: helpdeskQueryKeys.subtasks(user?.id, taskId),
    queryFn: async ({ signal }) => {
      const res = await subtasksService.listSubtasks(taskId, { signal });
      return normalizeListResponse(res);
    },
    enabled: canQuery,
  });
}

export function useCreateSubtaskMutation(taskId) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: async (payload) => {
      const res = await subtasksService.createSubtask(taskId, payload);
      return normalizeItemResponse(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.subtasks(user?.id, taskId),
      });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.myWork(user?.id) });
    },
  });
}

export function useUpdateSubtaskMutation(taskId) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: async ({ subtaskId, payload }) => {
      const res = await subtasksService.updateSubtask(subtaskId, payload);
      return normalizeItemResponse(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.subtasks(user?.id, taskId),
      });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.myWork(user?.id) });
    },
  });
}

export function useDeleteSubtaskMutation(taskId) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: (subtaskId) => subtasksService.deleteSubtask(subtaskId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.subtasks(user?.id, taskId),
      });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.myWork(user?.id) });
    },
  });
}
