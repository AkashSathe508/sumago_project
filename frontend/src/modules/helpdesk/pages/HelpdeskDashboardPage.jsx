import { useNavigate } from 'react-router-dom';
import { DashboardCard } from '../../../common/DashboardCard';
import { KpiDocumentIcon } from '../components/KpiDocumentIcon';
import { TicketsByStatusChart } from '../components/TicketsByStatusChart';
import { TaskOverviewChart } from '../components/TaskOverviewChart';
import { DashboardActivityTable } from '../components/DashboardActivityTable';
import {
  DASHBOARD_KPI_PREVIEW,
  MY_TASKS_PREVIEW,
  RECENT_TICKETS_PREVIEW,
  TASK_OVERVIEW_PREVIEW,
  TICKETS_BY_STATUS_PREVIEW,
} from '../mocks/dashboardMockData';

export function HelpdeskDashboardPage() {
  const navigate = useNavigate();

  const kpiCards = [
    {
      id: 'open-tickets',
      label: 'Open Tickets',
      value: DASHBOARD_KPI_PREVIEW.openTickets,
      iconBgClass: 'bg-[#FBEAEA]',
      iconColor: '#E66B6B',
      to: '/helpdesk/tickets',
    },
    {
      id: 'in-progress',
      label: 'In Progress',
      value: DASHBOARD_KPI_PREVIEW.inProgressTickets,
      iconBgClass: 'bg-[#E6F2FA]',
      iconColor: '#599BC9',
      to: '/helpdesk/tickets',
    },
    {
      id: 'resolved',
      label: 'Resolved',
      value: DASHBOARD_KPI_PREVIEW.resolvedTickets,
      iconBgClass: 'bg-[#E7F6EA]',
      iconColor: '#69BE78',
      to: '/helpdesk/tickets',
    },
    {
      id: 'my-tasks',
      label: 'My Tasks',
      value: DASHBOARD_KPI_PREVIEW.myTasks,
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

      {/* Row 2: Tickets by Status (Doughnut) & Task Overview (Grouped Bar) */}
      <section
        aria-label="Helpdesk Charts"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <div className="lg:col-span-5">
          <TicketsByStatusChart data={TICKETS_BY_STATUS_PREVIEW} />
        </div>
        <div className="lg:col-span-7">
          <TaskOverviewChart data={TASK_OVERVIEW_PREVIEW} />
        </div>
      </section>

      {/* Row 3: Recent Tickets & My Tasks Tabbed Table */}
      <DashboardActivityTable
        tickets={RECENT_TICKETS_PREVIEW}
        tasks={MY_TASKS_PREVIEW}
      />
    </div>
  );
}
