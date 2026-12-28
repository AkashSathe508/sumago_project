import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { Tabs } from '../../../common/Tabs';
import { DataTable } from '../../../common/DataTable';
import { PriorityBadge } from '../../../common/PriorityBadge';
import { StatusBadge } from '../../../common/StatusBadge';
import { formatDateShort } from '../utils/dateAndSla';

export function DashboardActivityTable({ tickets = [], tasks = [] }) {
  const [activeTab, setActiveTab] = useState('recent-tickets');

  const tabs = [
    { id: 'recent-tickets', label: 'Recent Tickets' },
    { id: 'my-tasks', label: 'My Tasks' },
  ];

  const ticketColumns = [
    {
      key: 'serial',
      header: '#',
      headerClassName: 'w-12 text-center',
      cellClassName: 'text-center text-[#475569] font-medium',
      render: (_row, index) => index + 1,
    },
    {
      key: 'ticket_code',
      header: 'Ticket ID',
      cellClassName: 'font-medium text-[#17212B]',
      render: (row) => row.ticket_code || row.id?.slice(0, 8),
    },
    {
      key: 'title',
      header: 'Subject',
      cellClassName: 'text-[#1E293B] max-w-[260px] truncate',
    },
    {
      key: 'raised_by_name',
      header: 'Raised By',
      cellClassName: 'text-[#334155]',
      render: (row) => row.raised_by_name || '—',
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row) => <PriorityBadge priority={row.priority} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'action',
      header: 'Action',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (row) => (
        <Link
          to={`/helpdesk/tickets/${row.id}`}
          className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#3B82B0] hover:text-[#256085]"
        >
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span>View</span>
        </Link>
      ),
    },
  ];

  const taskColumns = [
    {
      key: 'serial',
      header: '#',
      headerClassName: 'w-12 text-center',
      cellClassName: 'text-center text-[#475569] font-medium',
      render: (_row, index) => index + 1,
    },
    {
      key: 'title',
      header: 'Task',
      cellClassName: 'font-medium text-[#17212B] max-w-[240px] truncate',
    },
    {
      key: 'project_name',
      header: 'Project',
      cellClassName: 'text-[#334155]',
      render: (row) => row.project_name || 'No Project',
    },
    {
      key: 'due_date',
      header: 'Deadline',
      cellClassName: 'text-[#475569] tabular-nums',
      render: (row) => formatDateShort(row.due_date),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row) => <PriorityBadge priority={row.priority} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'action',
      header: 'Action',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (row) => (
        <Link
          to={`/helpdesk/tasks/${row.id}`}
          className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#3B82B0] hover:text-[#256085]"
        >
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span>View</span>
        </Link>
      ),
    },
  ];

  const viewAllTarget =
    activeTab === 'recent-tickets' ? '/helpdesk/tickets' : '/helpdesk/tasks';

  return (
    <section className="rounded-[12px] border border-[#E2E5E9] bg-white shadow-[var(--shadow-card)] overflow-hidden">
      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        rightSlot={
          <Link
            to={viewAllTarget}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B82B0] hover:text-[#256085]"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
      />

      {activeTab === 'recent-tickets' ? (
        <DataTable
          columns={ticketColumns}
          data={tickets}
          emptyMessage="No authorized tickets found."
        />
      ) : (
        <DataTable
          columns={taskColumns}
          data={tasks}
          emptyMessage="No tasks currently assigned to you."
        />
      )}
    </section>
  );
}
