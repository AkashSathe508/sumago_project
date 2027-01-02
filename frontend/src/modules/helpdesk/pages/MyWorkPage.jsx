import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Calendar, CheckSquare, ChevronRight, Clock } from 'lucide-react';
import { DashboardCard } from '../../../common/DashboardCard';
import { DataTable } from '../../../common/DataTable';
import { EmptyState } from '../../../common/EmptyState';
import { ErrorState } from '../../../common/ErrorState';
import { FilterBar } from '../../../common/FilterBar';
import { LoadingState } from '../../../common/LoadingState';
import { PriorityBadge } from '../../../common/PriorityBadge';
import { SearchInput } from '../../../common/SearchInput';
import { Select } from '../../../common/Select';
import { StatusBadge } from '../../../common/StatusBadge';
import { useMyWorkQuery } from '../hooks/useHelpdeskQueries';
import { formatDateShort } from '../utils/dateAndSla';

const PRIORITY_RANK = { urgent: 4, high: 3, medium: 2, low: 1 };

const BUCKET_META = {
  overdue: { label: 'Overdue', className: 'bg-[#FBEAEA] text-[#C44B4B]' },
  due_today: { label: 'Due Today', className: 'bg-[#FDF3D7] text-[#A57518]' },
  due_this_week: { label: 'Due This Week', className: 'bg-[#E6F2FA] text-[#3477A3]' },
};

const TYPE_LABEL = {
  task: 'Task',
  subtask: 'Subtask',
  ticket: 'Ticket',
};

function resolveItemHref(item) {
  if (item.type === 'ticket') return `/helpdesk/tickets/${item.id}`;
  if (item.type === 'subtask' && item.task_id) {
    return `/helpdesk/tasks/${item.task_id}`;
  }
  return `/helpdesk/tasks/${item.id}`;
}

export function MyWorkPage() {
  const { data, isLoading, error, refetch } = useMyWorkQuery();

  const [search, setSearch] = useState('');
  const [bucketFilter, setBucketFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('deadline_asc');

  const allItems = useMemo(() => {
    if (!data?.data) return [];
    return [
      ...(data.data.overdue || []),
      ...(data.data.due_today || []),
      ...(data.data.due_this_week || []),
    ];
  }, [data]);

  const statusOptions = useMemo(() => {
    const unique = Array.from(
      new Set(allItems.map((i) => i.status).filter(Boolean))
    );
    return [
      { value: 'all', label: 'All Statuses' },
      ...unique.map((s) => ({ value: s, label: s.replaceAll('_', ' ') })),
    ];
  }, [allItems]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = allItems.filter((item) => {
      if (bucketFilter !== 'all' && item.bucket !== bucketFilter) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (priorityFilter !== 'all' && item.priority !== priorityFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (q) {
        const hay = `${item.title || ''} ${item.ticket_code || ''} ${item.project_name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'priority_desc') {
        return (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0);
      }
      if (sortBy === 'title_asc') {
        return (a.title || '').localeCompare(b.title || '');
      }
      const aDate = a.due_date || '9999-12-31';
      const bDate = b.due_date || '9999-12-31';
      return sortBy === 'deadline_desc'
        ? bDate.localeCompare(aDate)
        : aDate.localeCompare(bDate);
    });
  }, [allItems, bucketFilter, typeFilter, priorityFilter, statusFilter, search, sortBy]);

  if (isLoading) {
    return <LoadingState message="Loading your assigned work..." rows={5} />;
  }

  if (error) {
    return (
      <ErrorState
        title="Unable to load My Work"
        message={error.message || 'Failed to fetch your assigned items.'}
        onRetry={refetch}
      />
    );
  }

  const counts = data?.counts || { overdue: 0, due_today: 0, due_this_week: 0 };
  const hasFilters =
    Boolean(search) ||
    bucketFilter !== 'all' ||
    typeFilter !== 'all' ||
    priorityFilter !== 'all' ||
    statusFilter !== 'all';

  const columns = [
    {
      key: 'type',
      header: 'Type',
      render: (row) => (
        <span className="inline-flex rounded-md bg-[#EEF1F4] px-2 py-0.5 text-[11px] font-semibold text-[#203F50]">
          {TYPE_LABEL[row.type] || row.type}
        </span>
      ),
    },
    {
      key: 'title',
      header: 'Item',
      render: (row) => (
        <div className="min-w-0">
          <Link
            to={resolveItemHref(row)}
            className="font-semibold text-[#17212B] hover:text-[#3B82B0]"
          >
            {row.ticket_code ? `${row.ticket_code} — ` : ''}
            {row.title}
          </Link>
        </div>
      ),
    },
    {
      key: 'project_name',
      header: 'Project',
      render: (row) => row.project_name || 'No Project',
    },
    {
      key: 'bucket',
      header: 'Window',
      render: (row) => {
        const meta = BUCKET_META[row.bucket] || {
          label: row.bucket,
          className: 'bg-[#F1F5F9] text-[#475569]',
        };
        return (
          <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.className}`}
          >
            {meta.label}
          </span>
        );
      },
    },
    {
      key: 'due_date',
      header: 'Due Date (IST)',
      cellClassName: 'tabular-nums text-[#475569]',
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
          to={resolveItemHref(row)}
          className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#3B82B0] hover:text-[#256085]"
        >
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Open</span>
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#17212B]">My Work</h2>
          <p className="text-xs text-[#64748B]">
            Your active tasks, subtasks, and tickets grouped in{' '}
            <span className="font-medium text-[#334155]">
              {data?.timezone || 'Asia/Kolkata'}
            </span>
            {data?.reference_date
              ? ` (Reference: ${formatDateShort(data.reference_date)})`
              : ''}
          </p>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DashboardCard
          label="Overdue"
          value={counts.overdue}
          iconBgClass="bg-[#FBEAEA]"
          icon={<AlertTriangle className="h-5 w-5 text-[#E66B6B]" />}
          onClick={() =>
            setBucketFilter((prev) => (prev === 'overdue' ? 'all' : 'overdue'))
          }
        />
        <DashboardCard
          label="Due Today"
          value={counts.due_today}
          iconBgClass="bg-[#FDF3D7]"
          icon={<Clock className="h-5 w-5 text-[#E0A83A]" />}
          onClick={() =>
            setBucketFilter((prev) =>
              prev === 'due_today' ? 'all' : 'due_today'
            )
          }
        />
        <DashboardCard
          label="Due This Week"
          value={counts.due_this_week}
          iconBgClass="bg-[#E6F2FA]"
          icon={<Calendar className="h-5 w-5 text-[#599BC9]" />}
          onClick={() =>
            setBucketFilter((prev) =>
              prev === 'due_this_week' ? 'all' : 'due_this_week'
            )
          }
        />
      </div>

      {/* Filters */}
      <FilterBar
        hasActiveFilters={hasFilters}
        onReset={() => {
          setSearch('');
          setBucketFilter('all');
          setTypeFilter('all');
          setPriorityFilter('all');
          setStatusFilter('all');
        }}
      >
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search title, ticket code, or project..."
          ariaLabel="Search My Work items"
          className="w-full sm:w-64"
        />
        <Select
          aria-label="Filter by deadline window"
          value={bucketFilter}
          onChange={(e) => setBucketFilter(e.target.value)}
          options={[
            { value: 'all', label: 'All Deadlines' },
            { value: 'overdue', label: 'Overdue' },
            { value: 'due_today', label: 'Due Today' },
            { value: 'due_this_week', label: 'Due This Week' },
          ]}
        />
        <Select
          aria-label="Filter by item type"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          options={[
            { value: 'all', label: 'All Types' },
            { value: 'task', label: 'Tasks' },
            { value: 'subtask', label: 'Subtasks' },
            { value: 'ticket', label: 'Tickets' },
          ]}
        />
        <Select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          options={[
            { value: 'all', label: 'All Priorities' },
            { value: 'urgent', label: 'Urgent' },
            { value: 'high', label: 'High' },
            { value: 'medium', label: 'Medium' },
            { value: 'low', label: 'Low' },
          ]}
        />
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={statusOptions}
        />
        <Select
          aria-label="Sort items"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          options={[
            { value: 'deadline_asc', label: 'Deadline: Earliest' },
            { value: 'deadline_desc', label: 'Deadline: Latest' },
            { value: 'priority_desc', label: 'Priority: Highest' },
            { value: 'title_asc', label: 'Title: A–Z' },
          ]}
        />
      </FilterBar>

      {/* Items Table */}
      {filteredItems.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title={allItems.length === 0 ? 'All caught up!' : 'No matching items'}
          description={
            allItems.length === 0
              ? 'You have no overdue or upcoming tasks, subtasks, or tickets this week.'
              : 'Adjust or reset your filters to view your assigned work.'
          }
        />
      ) : (
        <section className="rounded-[12px] border border-[#E2E5E9] bg-white shadow-[var(--shadow-card)] overflow-hidden">
          <DataTable columns={columns} data={filteredItems} />
        </section>
      )}
    </div>
  );
}
