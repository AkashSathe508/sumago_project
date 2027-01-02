import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../../context/useAuth';
import { MODULE_3_ROLES } from '../../../lib/rbac';
import { ticketsService } from '../services/ticketsService';
import {
  normalizeItemResponse,
  normalizeListResponse,
} from '../utils/responseNormalizers';
import { helpdeskQueryKeys } from './queryKeys';

export function useTicketsQuery({ enabled = true } = {}) {
  const { isAuthorized, user, hasRole } = useAuth();
  const canQuery = Boolean(enabled && isAuthorized && hasRole(MODULE_3_ROLES));

  return useQuery({
    queryKey: helpdeskQueryKeys.tickets(user?.id),
    queryFn: async ({ signal }) => {
      const res = await ticketsService.listTickets({ signal });
      return normalizeListResponse(res);
    },
    enabled: canQuery,
  });
}

export function useTicketDetailQuery(ticketId, { enabled = true } = {}) {
  const { isAuthorized, user, hasRole } = useAuth();
  const canQuery = Boolean(
    enabled && ticketId && isAuthorized && hasRole(MODULE_3_ROLES)
  );

  return useQuery({
    queryKey: helpdeskQueryKeys.ticket(user?.id, ticketId),
    queryFn: async ({ signal }) => {
      const res = await ticketsService.getTicketById(ticketId, { signal });
      return normalizeItemResponse(res);
    },
    enabled: canQuery,
  });
}

export function useTicketHistoryQuery(ticketId, { enabled = true } = {}) {
  const { isAuthorized, user, hasRole } = useAuth();
  const canQuery = Boolean(
    enabled && ticketId && isAuthorized && hasRole(MODULE_3_ROLES)
  );

  return useQuery({
    queryKey: helpdeskQueryKeys.ticketHistory(user?.id, ticketId),
    queryFn: async ({ signal }) => {
      const res = await ticketsService.getTicketHistory(ticketId, { signal });
      return normalizeListResponse(res);
    },
    enabled: canQuery,
  });
}

export function useCreateTicketMutation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: async (payload) => {
      const res = await ticketsService.createTicket(payload);
      return normalizeItemResponse(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.tickets(user?.id) });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.myWork(user?.id) });
    },
  });
}

export function useAssignTicketMutation(ticketId) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: async (assignedTo) => {
      const res = await ticketsService.assignTicket(ticketId, assignedTo);
      return normalizeItemResponse(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.tickets(user?.id) });
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.ticket(user?.id, ticketId),
      });
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.ticketHistory(user?.id, ticketId),
      });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.myWork(user?.id) });
    },
  });
}

export function useUpdateTicketStatusMutation(ticketId) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: async (status) => {
      const res = await ticketsService.updateTicketStatus(ticketId, status);
      return normalizeItemResponse(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.tickets(user?.id) });
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.ticket(user?.id, ticketId),
      });
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.ticketHistory(user?.id, ticketId),
      });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.myWork(user?.id) });
    },
  });
}

export function useUpdateTicketPriorityMutation(ticketId) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    retry: false,
    mutationFn: async (priority) => {
      const res = await ticketsService.updateTicketPriority(ticketId, priority);
      return normalizeItemResponse(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.tickets(user?.id) });
      queryClient.invalidateQueries({
        queryKey: helpdeskQueryKeys.ticket(user?.id, ticketId),
      });
      queryClient.invalidateQueries({ queryKey: helpdeskQueryKeys.myWork(user?.id) });
    },
  });
}
