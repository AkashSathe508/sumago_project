import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ChevronRight,
  Clock,
  FolderKanban,
  Plus,
  Ticket as TicketIcon,
} from 'lucide-react';
import { Button } from '../../../common/Button';
import { DashboardCard } from '../../../common/DashboardCard';
import { DataTable } from '../../../common/DataTable';
import { EmptyState } from '../../../common/EmptyState';
import { ErrorState } from '../../../common/ErrorState';
import { FilterBar } from '../../../common/FilterBar';
import { LoadingState } from '../../../common/LoadingState';
import { Pagination } from '../../../common/Pagination';
import { PriorityBadge } from '../../../common/PriorityBadge';
import { SearchInput } from '../../../common/SearchInput';
import { Select } from '../../../common/Select';
import { StatusBadge } from '../../../common/StatusBadge';
import { UserAvatar } from '../../../common/UserAvatar';
import { RaiseTicketModal } from '../components/RaiseTicketModal';
import { SLAIndicator } from '../components/SLAIndicator';
import { useTicketsQuery } from '../hooks/useHelpdeskQueries';
import { aggregateTicketStatusBuckets } from '../utils/ticketStatusMapper';

const PRIORITY_RANK = { urgent: 4, high: 3, medium: 2, low: 1 };
const PAGE_SIZE = 10;

export function TicketsListPage() {
  const { data: tickets = [], isLoading, error, refetch } = useTicketsQuery();

  const [isRaiseOpen, setIsRaiseOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created_desc');
  const [page, setPage] = useState(1);

  const stats = useMemo(() => {
    const byStatus = tickets.reduce((acc, t) => {
      const k = String(t.status || '').toLowerCase();
      if (k) acc[k] = (acc[k] || 0) + 1;
      return acc;
    }, {});
    const buckets = aggregateTicketStatusBuckets(byStatus);
    const overdueCount = tickets.filter((t) => Boolean(t.is_overdue)).length;
    return { ...buckets, overdueCount };
  }, [tickets]);

  const categoryOptions = useMemo(() => {
    const cats = Array.from(
      new Set(tickets.map((t) => t.category).filter(Boolean))
    ).sort();
    return [
      { value: 'all', label: 'All Categories' },
      ...cats.map((c) => ({ value: c, label: c })),
    ];
  }, [tickets]);

  const assigneeOptions = useMemo(() => {
    const names = Array.from(
      new Set(tickets.map((t) => t.assigned_to_name).filter(Boolean))
    ).sort();
    return [
      { value: 'all', label: 'All Assignees' },
      { value: 'unassigned', label: 'Unassigned' },
      ...names.map((name) => ({ value: name, label: name })),
    ];
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = tickets.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (categoryFilter !== 'all' && (t.category || '') !== categoryFilter) {
        return false;
      }
      if (assigneeFilter === 'unassigned' && t.assigned_to) return false;
      if (
        assigneeFilter !== 'all' &&
        assigneeFilter !== 'unassigned' &&
        t.assigned_to_name !== assigneeFilter
      ) {
        return false;
      }
      if (q) {
        const hay = `${t.ticket_code || ''} ${t.title || ''} ${t.raised_by_name || ''} ${t.project_name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'priority_desc') {
        return (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0);
      }
      if (sortBy === 'due_asc') {
        const aDue = a.due_at ? Date.parse(a.due_at) : Number.MAX_SAFE_INTEGER;
        const bDue = b.due_at ? Date.parse(b.due_at) : Number.MAX_SAFE_INTEGER;
        return aDue - bDue;
      }
      return Date.parse(b.created_at || 0) - Date.parse(a.created_at || 0);
    });
  }, [
    tickets,
    search,
    statusFilter,
    priorityFilter,
    categoryFilter,
    assigneeFilter,
    sortBy,
  ]);

  const safePage = Math.min(
    page,
    Math.max(1, Math.ceil(filteredTickets.length / PAGE_SIZE))
  );
  const paginatedTickets = filteredTickets.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  if (isLoading) {
    return <LoadingState message="Loading helpdesk tickets..." rows={5} />;
  }

  if (error) {
    return (
      <ErrorState
        title="Unable to load tickets"
        message={error.message || 'Failed to fetch helpdesk tickets.'}
        onRetry={refetch}
      />
    );
  }

  const hasFilters =
    Boolean(search) ||
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    categoryFilter !== 'all' ||
    assigneeFilter !== 'all';

  const columns = [
    {
      key: 'ticket_code',
      header: 'Ticket ID',
      cellClassName: 'font-semibold text-[#17212B]',
      render: (row) => (
        <Link
          to={`/helpdesk/tickets/${row.id}`}
          className="text-[#2B6789] hover:underline"
        >
          {row.ticket_code || row.id?.slice(0, 8)}
        </Link>
      ),
    },
    {
      key: 'title',
      header: 'Subject',
      cellClassName: 'max-w-[240px] truncate text-[#17212B] font-medium',
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => row.category || '—',
    },
    {
      key: 'raised_by_name',
      header: 'Raised By',
      render: (row) => <UserAvatar name={row.raised_by_name} fallbackLabel="—" />,
    },
    {
      key: 'assigned_to_name',
      header: 'Assigned To',
      render: (row) => <UserAvatar name={row.assigned_to_name} />,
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
      key: 'sla',
      header: 'SLA / Deadline',
      render: (row) => <SLAIndicator ticket={row} />,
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#17212B]">Helpdesk Tickets</h2>
          <p className="text-xs text-[#64748B]">
            Track, prioritize, and resolve support tickets with SLA deadlines.
          </p>
        </div>
        <Button variant="primary" onClick={() => setIsRaiseOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Raise Ticket</span>
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard
          label="Total Tickets"
          value={stats.total}
          iconBgClass="bg-[#F1EAF7]"
          icon={<TicketIcon className="h-5 w-5 text-[#9872B4]" />}
        />
        <DashboardCard
          label="Open / Assigned"
          value={stats.open}
          iconBgClass="bg-[#FBEAEA]"
          icon={<FolderKanban className="h-5 w-5 text-[#E66B6B]" />}
        />
        <DashboardCard
          label="In Progress / Pending"
          value={stats.inProgress}
          iconBgClass="bg-[#E6F2FA]"
          icon={<Clock className="h-5 w-5 text-[#599BC9]" />}
        />
        <DashboardCard
          label="Overdue SLA"
          value={stats.overdueCount}
          iconBgClass="bg-[#FEE2E2]"
          icon={<AlertTriangle className="h-5 w-5 text-[#DC2626]" />}
        />
      </div>

      {/* Filter Bar */}
      <FilterBar
        hasActiveFilters={hasFilters}
        onReset={() => {
          setSearch('');
          setStatusFilter('all');
          setPriorityFilter('all');
          setCategoryFilter('all');
          setAssigneeFilter('all');
          setPage(1);
        }}
      >
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search TKT-XXXX, subject, raiser..."
          ariaLabel="Search tickets"
          className="w-full sm:w-64"
        />
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          options={[
            { value: 'all', label: 'All Statuses' },
            { value: 'open', label: 'Open' },
            { value: 'assigned', label: 'Assigned' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'pending', label: 'Pending' },
            { value: 'resolved', label: 'Resolved' },
            { value: 'closed', label: 'Closed' },
          ]}
        />
        <Select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) => {
            setPriorityFilter(e.target.value);
            setPage(1);
          }}
          options={[
            { value: 'all', label: 'All Priorities' },
            { value: 'urgent', label: 'Urgent' },
            { value: 'high', label: 'High' },
            { value: 'medium', label: 'Medium' },
            { value: 'low', label: 'Low' },
          ]}
        />
        <Select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          options={categoryOptions}
        />
        <Select
          aria-label="Filter by assignee"
          value={assigneeFilter}
          onChange={(e) => {
            setAssigneeFilter(e.target.value);
            setPage(1);
          }}
          options={assigneeOptions}
        />
        <Select
          aria-label="Sort tickets"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          options={[
            { value: 'created_desc', label: 'Newest First' },
            { value: 'due_asc', label: 'SLA Due: Earliest' },
            { value: 'priority_desc', label: 'Priority: Highest' },
          ]}
        />
      </FilterBar>

      {/* Tickets Table */}
      {paginatedTickets.length === 0 ? (
        <EmptyState
          icon={TicketIcon}
          title={tickets.length === 0 ? 'No tickets raised yet' : 'No matching tickets'}
          description={
            tickets.length === 0
              ? 'Raise your first helpdesk ticket to start tracking issues.'
              : 'Adjust your search or filters to view matching tickets.'
          }
          action={
            tickets.length === 0 ? (
              <Button variant="primary" size="sm" onClick={() => setIsRaiseOpen(true)}>
                Raise Ticket
              </Button>
            ) : null
          }
        />
      ) : (
        <section className="rounded-[12px] border border-[#E2E5E9] bg-white shadow-[var(--shadow-card)] overflow-hidden">
          <DataTable columns={columns} data={paginatedTickets} />
          <Pagination
            currentPage={safePage}
            totalItems={filteredTickets.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </section>
      )}

      <RaiseTicketModal
        isOpen={isRaiseOpen}
        onClose={() => setIsRaiseOpen(false)}
      />
    </div>
  );
}
