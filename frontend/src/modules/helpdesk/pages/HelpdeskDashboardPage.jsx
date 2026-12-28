import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardCard } from '../../../common/DashboardCard';
import { LoadingState } from '../../../common/LoadingState';
import { ErrorState } from '../../../common/ErrorState';
import { useAuth } from '../../../context/useAuth';
import { KpiDocumentIcon } from '../components/KpiDocumentIcon';
import { TicketsByStatusChart } from '../components/TicketsByStatusChart';
import { TaskOverviewChart } from '../components/TaskOverviewChart';
import { DashboardActivityTable } from '../components/DashboardActivityTable';
import { useTasksQuery, useTicketsQuery } from '../hooks/useHelpdeskQueries';
import { aggregateTicketStatusBuckets } from '../utils/ticketStatusMapper';

export function HelpdeskDashboardPage() {
  const navigate = useNavigate();
  const { profile } = useAuth();

  const ticketsQuery = useTicketsQuery();
  const tasksQuery = useTasksQuery();

  const tickets = useMemo(
    () => ticketsQuery.data || [],
    [ticketsQuery.data]
  );
  const tasks = useMemo(
    () => tasksQuery.data || [],
    [tasksQuery.data]
  );

  const ticketStats = useMemo(() => {
    const byStatus = tickets.reduce((acc, ticket) => {
      const key = String(ticket.status || '').toLowerCase();
      if (key) acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    return aggregateTicketStatusBuckets(byStatus);
  }, [tickets]);

  const myAssignedTasks = useMemo(() => {
    if (!profile?.id) return [];
    return tasks.filter((task) => task.assigned_to === profile.id);
  }, [tasks, profile]);

  const myActiveTaskCount = useMemo(
    () => myAssignedTasks.filter((task) => task.status !== 'completed').length,
    [myAssignedTasks]
  );

  const isLoading = ticketsQuery.isLoading || tasksQuery.isLoading;
  const error = ticketsQuery.error || tasksQuery.error;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <LoadingState message="Loading Helpdesk & Task overview..." rows={4} />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Unable to load Helpdesk overview"
        message={error.message || 'Failed to retrieve tickets or tasks from the server.'}
        onRetry={() => {
          ticketsQuery.refetch();
          tasksQuery.refetch();
        }}
      />
    );
  }

  const kpiCards = [
    {
      id: 'open-tickets',
      label: 'Open Tickets',
      value: ticketStats.open,
      iconBgClass: 'bg-[#FBEAEA]',
      iconColor: '#E66B6B',
      to: '/helpdesk/tickets',
    },
    {
      id: 'in-progress',
      label: 'In Progress',
      value: ticketStats.inProgress,
      iconBgClass: 'bg-[#E6F2FA]',
      iconColor: '#599BC9',
      to: '/helpdesk/tickets',
    },
    {
      id: 'resolved',
      label: 'Resolved',
      value: ticketStats.resolved,
      iconBgClass: 'bg-[#E7F6EA]',
      iconColor: '#69BE78',
      to: '/helpdesk/tickets',
    },
    {
      id: 'my-tasks',
      label: 'My Tasks',
      value: myActiveTaskCount,
      iconBgClass: 'bg-[#F1EAF7]',
      iconColor: '#9872B4',
      to: '/helpdesk/my-work',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Row 1: Four KPI Cards */}
      <section
        aria-label="Helpdesk KPI Summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {kpiCards.map((card) => (
          <DashboardCard
            key={card.id}
            label={card.label}
            value={card.value}
            iconBgClass={card.iconBgClass}
            icon={<KpiDocumentIcon fillColor={card.iconColor} />}
            onClick={() => navigate(card.to)}
          />
        ))}
      </section>

      {/* Row 2: Tickets by Status (Doughnut) & Task Overview (Unavailable state when backend lacks history) */}
      <section
        aria-label="Helpdesk Charts"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <div className="lg:col-span-5">
          <TicketsByStatusChart data={ticketStats} />
        </div>
        <div className="lg:col-span-7">
          <TaskOverviewChart data={null} />
        </div>
      </section>

      {/* Row 3: Recent Tickets & My Tasks Tabbed Table */}
      <DashboardActivityTable
        tickets={tickets.slice(0, 5)}
        tasks={myAssignedTasks.slice(0, 5)}
      />
    </div>
  );
}
