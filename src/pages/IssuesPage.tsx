import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  LifeBuoy,
  Loader2,
  RefreshCw,
  Search,
  UserRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { fetchIssues } from '../api/issues';
import { getApiErrorMessage, getDateRangeParams } from '../api/normalize';
import { LogoLoader } from '../components/common/LogoLoader';
import { Modal } from '../components/common/Modal';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useFetchAdminList } from '../hooks/useFetchList';
import {
  useAssignIssue,
  useIssueDetail,
  useIssues,
  useResolveIssue,
  useUpdateIssueStatus,
} from '../hooks/useIssues';
import type {
  Issue,
  IssueListParams,
  IssuePriority,
  IssueStatus,
} from '../types';
import { exportRowsToCsv, formatCsvDateTime } from '../utils/exportCsv';

const STATUS_OPTIONS: { value: IssueStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'open', label: 'Open' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
];

const CATEGORY_OPTIONS: { value: string; label: string }[] = [
  { value: 'all', label: 'All categories' },
  { value: 'quiz', label: 'Quiz' },
  { value: 'account', label: 'Account' },
  { value: 'ai_response', label: 'AI response' },
  { value: 'technical', label: 'Technical' },
  { value: 'other', label: 'Other' },
];

const MIN_RESOLUTION_NOTE_LENGTH = 5;
const MAX_RESOLUTION_NOTE_LENGTH = 3000;

const STATUS_SUCCESS_MESSAGES: Record<
  'open' | 'in_progress' | 'closed',
  string
> = {
  in_progress:
    'Issue moved to In Progress. You can now add a resolution note.',
  open: 'Issue moved back to Open.',
  closed: 'Issue closed successfully.',
};

function formatLabel(value: string) {
  return value.replaceAll('_', ' ');
}

function formatDate(value?: string) {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function StatusBadge({ status }: { status: IssueStatus }) {
  const classes: Record<IssueStatus, string> = {
    open: 'bg-sky-50 text-sky-700',
    assigned: 'bg-violet-50 text-violet-700',
    in_progress: 'bg-amber-50 text-amber-700',
    resolved: 'bg-emerald-50 text-emerald-700',
    closed: 'bg-slate-100 text-slate-600',
  };
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ${
        classes[status] ?? 'bg-slate-100 text-slate-600'
      }`}
    >
      {formatLabel(status)}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: IssuePriority }) {
  const classes: Record<IssuePriority, string> = {
    low: 'bg-slate-100 text-slate-600',
    medium: 'bg-blue-50 text-blue-700',
    high: 'bg-orange-50 text-orange-700',
    urgent: 'bg-rose-50 text-rose-700',
  };
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ${
        classes[priority] ?? 'bg-slate-100 text-slate-600'
      }`}
    >
      {priority}
    </span>
  );
}

function SummaryCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  icon: typeof LifeBuoy;
  tone: 'teal' | 'rose' | 'amber' | 'green';
}) {
  const toneClasses = {
    teal: 'bg-[#0070BB]/10 text-[#0070BB]',
    rose: 'bg-rose-50 text-rose-700',
    amber: 'bg-amber-50 text-amber-700',
    green: 'bg-emerald-50 text-emerald-700',
  };
  return (
    <div className="rounded-xl border border-[#DCE4EE] bg-white p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <span className={`rounded-lg p-2 ${toneClasses[tone]}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-2 text-xl font-semibold text-slate-900 tabular-nums">
        {value}
      </p>
    </div>
  );
}

export function IssuesPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const [statusFilter, setStatusFilter] = useState<IssueStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<
    IssuePriority | 'all'
  >('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [dateRange, setDateRange] = useState<'all' | '7' | '30' | '90'>('all');
  const [selectedIssueId, setSelectedIssueId] = useState<string>();
  const [isExporting, setIsExporting] = useState(false);

  const listParams = useMemo<IssueListParams>(() => {
    const params: IssueListParams = {
      page: currentPage,
      limit: pageSize,
    };
    if (statusFilter !== 'all') params.status = statusFilter;
    if (priorityFilter !== 'all') params.priority = priorityFilter;
    if (categoryFilter !== 'all') params.category = categoryFilter;
    if (assigneeFilter !== 'all') params.assigneeId = assigneeFilter;
    if (debouncedSearch) params.search = debouncedSearch;
    if (dateRange !== 'all') {
      const range = getDateRangeParams(Number(dateRange));
      params.fromDate = range.fromDate;
      params.toDate = range.toDate;
    }
    return params;
  }, [
    currentPage,
    pageSize,
    statusFilter,
    priorityFilter,
    categoryFilter,
    assigneeFilter,
    debouncedSearch,
    dateRange,
  ]);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useIssues(listParams);
  const { data: adminsData } = useFetchAdminList();
  const detailQuery = useIssueDetail(selectedIssueId);

  const assignMutation = useAssignIssue();
  const statusMutation = useUpdateIssueStatus();
  const resolveMutation = useResolveIssue();

  const adminOptions = useMemo(() => {
    const rawAdmins = adminsData?.data ?? [];
    return rawAdmins
      .map((admin) => ({
        id: admin._id ?? admin.id ?? '',
        name:
          [admin.firstName, admin.lastName].filter(Boolean).join(' ') ||
          admin.name ||
          admin.email,
        email: admin.email,
      }))
      .filter((admin) => Boolean(admin.id));
  }, [adminsData?.data]);

  const adminMap = useMemo(
    () => new Map(adminOptions.map((a) => [a.id, a])),
    [adminOptions]
  );

  const issues = useMemo(() => data?.data ?? [], [data?.data]);
  const totalCount = data?.total ?? issues.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const selectedListIssue = issues.find(
    (issue) => issue.id === selectedIssueId
  );
  const selectedIssue: Issue | undefined =
    detailQuery.data?.data ?? selectedListIssue;

  const urgentCount = issues.filter(
    (issue) =>
      issue.priority === 'urgent' &&
      issue.status !== 'resolved' &&
      issue.status !== 'closed'
  ).length;
  const inProgressCount = issues.filter(
    (issue) => issue.status === 'in_progress'
  ).length;
  const resolvedCount = issues.filter((issue) =>
    ['resolved', 'closed'].includes(issue.status)
  ).length;

  const getAssigneeLabel = (issue: Issue): string => {
    if (!issue.assignee?.id) {
      return issue.assignee?.name || 'Unassigned';
    }
    const matched = adminMap.get(issue.assignee.id);
    if (matched) return matched.name;
    return issue.assignee.name || 'Assigned admin';
  };

  const handleAssignIssue = (assigneeId: string) => {
    if (!selectedIssue || !assigneeId) return;
    assignMutation.mutate(
      { issueId: selectedIssue.id, payload: { assigneeId } },
      {
        onSuccess: (res) => {
          toast.success(res.message || 'Issue assigned successfully.');
        },
        onError: (err) => {
          toast.error(getApiErrorMessage(err, 'Failed to assign issue.'));
        },
      }
    );
  };

  const handleStatusChange = (status: 'open' | 'in_progress' | 'closed') => {
    if (!selectedIssue) return;
    if (status === 'closed' && selectedIssue.status !== 'resolved') {
      toast.error('Only resolved issues can be closed.');
      return;
    }
    statusMutation.mutate(
      { issueId: selectedIssue.id, payload: { status } },
      {
        onSuccess: () => {
          toast.success(STATUS_SUCCESS_MESSAGES[status]);
        },
        onError: (err) => {
          toast.error(
            getApiErrorMessage(err, 'Failed to update issue status.')
          );
        },
      }
    );
  };

  const handleResolveIssue = (note: string) => {
    if (!selectedIssue) return;
    resolveMutation.mutate(
      { issueId: selectedIssue.id, payload: { resolutionNote: note } },
      {
        onSuccess: (res) => {
          toast.success(res.message || 'Issue marked as resolved.');
        },
        onError: (err) => {
          toast.error(getApiErrorMessage(err, 'Failed to resolve issue.'));
        },
      }
    );
  };

  const handleExportCsv = async () => {
    if (isExporting) return;
    if (totalCount === 0) {
      toast.info('No issues to export.');
      return;
    }

    setIsExporting(true);
    try {
      let allIssues: Issue[] = [];

      if (totalCount <= issues.length && safePage === 1) {
        allIssues = issues;
      } else {
        const baseFilterParams: IssueListParams = {};
        if (listParams.status) baseFilterParams.status = listParams.status;
        if (listParams.priority) {
          baseFilterParams.priority = listParams.priority;
        }
        if (listParams.category) {
          baseFilterParams.category = listParams.category;
        }
        if (listParams.assigneeId) {
          baseFilterParams.assigneeId = listParams.assigneeId;
        }
        if (listParams.search) baseFilterParams.search = listParams.search;
        if (listParams.fromDate) {
          baseFilterParams.fromDate = listParams.fromDate;
        }
        if (listParams.toDate) baseFilterParams.toDate = listParams.toDate;

        const seenIds = new Set<string>();
        for (let page = 1; page <= 50; page++) {
          const response = await fetchIssues({
            ...baseFilterParams,
            page,
            limit: 100,
          });
          if (response.data.length === 0) break;

          let addedCount = 0;
          for (const issue of response.data) {
            if (!seenIds.has(issue.id)) {
              seenIds.add(issue.id);
              allIssues.push(issue);
              addedCount += 1;
            }
          }

          if (addedCount === 0 || allIssues.length >= response.total) {
            break;
          }
        }
      }

      const rows = allIssues.map((issue) => ({
        issueId: issue.displayId,
        title: issue.title,
        category: formatLabel(issue.category),
        priority: issue.priority,
        status: formatLabel(issue.status),
        studentName: issue.student.name,
        studentEmail: issue.student.email,
        assignee: getAssigneeLabel(issue),
        description: issue.description,
        resolutionNote: issue.resolutionNote,
        createdAt: formatCsvDateTime(issue.createdAt),
        resolvedAt: formatCsvDateTime(issue.resolvedAt),
      }));

      const exported = exportRowsToCsv(rows, {
        filename: 'issues',
        headers: [
          { key: 'issueId', displayLabel: 'Issue ID' },
          { key: 'title', displayLabel: 'Title' },
          { key: 'category', displayLabel: 'Category' },
          { key: 'priority', displayLabel: 'Priority' },
          { key: 'status', displayLabel: 'Status' },
          { key: 'studentName', displayLabel: 'Student Name' },
          { key: 'studentEmail', displayLabel: 'Student Email' },
          { key: 'assignee', displayLabel: 'Assignee' },
          { key: 'description', displayLabel: 'Description' },
          { key: 'resolutionNote', displayLabel: 'Resolution Note' },
          { key: 'createdAt', displayLabel: 'Created At' },
          { key: 'resolvedAt', displayLabel: 'Resolved At' },
        ],
      });

      if (exported) {
        toast.success(`Exported ${rows.length} issues to CSV.`);
      } else {
        toast.info('No issues to export.');
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to export issues.'));
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return <LogoLoader />;
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-7xl rounded-xl border border-rose-200 bg-rose-50 px-5 py-6 text-sm text-rose-700">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>{getApiErrorMessage(error, 'Failed to load issues.')}</span>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-100/50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  const isAnyMutationPending =
    assignMutation.isPending ||
    statusMutation.isPending ||
    resolveMutation.isPending;

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Issue Management
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Review student reports, assign admins, update status, and record
            resolutions.
          </p>
        </div>

        <button
          type="button"
          disabled={isExporting || totalCount === 0}
          onClick={handleExportCsv}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#DCE4EE] bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isExporting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Download className="h-3.5 w-3.5" />
          )}
          {isExporting ? 'Exporting...' : 'Export CSV'}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Matching issues"
          value={totalCount}
          icon={LifeBuoy}
          tone="teal"
        />
        <SummaryCard
          label="Urgent active (page)"
          value={urgentCount}
          icon={AlertCircle}
          tone="rose"
        />
        <SummaryCard
          label="In progress (page)"
          value={inProgressCount}
          icon={Clock3}
          tone="amber"
        />
        <SummaryCard
          label="Resolved / closed (page)"
          value={resolvedCount}
          icon={CheckCircle2}
          tone="green"
        />
      </div>

      <section className="overflow-hidden rounded-xl border border-[#DCE4EE] bg-white">
        <div className="space-y-4 border-b border-slate-100 p-4 sm:px-5 sm:py-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Resolution queue ({totalCount})
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Filter by status, priority, category, assignee, or date.
                </p>
              </div>
              {isFetching && (
                <Loader2 className="h-4 w-4 animate-spin text-[#0070BB]" />
              )}
            </div>
            <div className="relative sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search issues or students..."
                aria-label="Search issues"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0070BB] focus:ring-2 focus:ring-[#0070BB]/15 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
            <FilterSelect
              label="Status"
              value={statusFilter}
              onChange={(value) => {
                if (STATUS_OPTIONS.some((option) => option.value === value)) {
                  const option = STATUS_OPTIONS.find(
                    (item) => item.value === value
                  );
                  if (option) setStatusFilter(option.value);
                  setCurrentPage(1);
                }
              }}
              options={STATUS_OPTIONS}
            />
            <FilterSelect
              label="Priority"
              value={priorityFilter}
              onChange={(value) => {
                if (
                  value === 'all' ||
                  value === 'low' ||
                  value === 'medium' ||
                  value === 'high' ||
                  value === 'urgent'
                ) {
                  setPriorityFilter(value);
                  setCurrentPage(1);
                }
              }}
              options={[
                { value: 'all', label: 'All priorities' },
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
                { value: 'urgent', label: 'Urgent' },
              ]}
            />
            <FilterSelect
              label="Category"
              value={categoryFilter}
              onChange={(value) => {
                setCategoryFilter(value);
                setCurrentPage(1);
              }}
              options={CATEGORY_OPTIONS}
            />
            <FilterSelect
              label="Assignee"
              value={assigneeFilter}
              onChange={(value) => {
                setAssigneeFilter(value);
                setCurrentPage(1);
              }}
              options={[
                { value: 'all', label: 'All assignees' },
                ...adminOptions.map((admin) => ({
                  value: admin.id,
                  label: admin.name,
                })),
              ]}
            />
            <FilterSelect
              label="Date range"
              value={dateRange}
              onChange={(value) => {
                if (
                  value === 'all' ||
                  value === '7' ||
                  value === '30' ||
                  value === '90'
                ) {
                  setDateRange(value);
                  setCurrentPage(1);
                }
              }}
              options={[
                { value: 'all', label: 'Any time' },
                { value: '7', label: 'Last 7 days' },
                { value: '30', label: 'Last 30 days' },
                { value: '90', label: 'Last 90 days' },
              ]}
            />
          </div>
        </div>

        <div className="space-y-3 p-3 lg:hidden">
          {issues.length ? (
            issues.map((issue) => (
              <article
                key={issue.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-slate-400">
                      {issue.displayId}
                    </p>
                    <h4 className="mt-0.5 truncate text-sm font-semibold text-slate-900">
                      {issue.title}
                    </h4>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {issue.student.name} · {formatLabel(issue.category)}
                    </p>
                  </div>
                  <PriorityBadge priority={issue.priority} />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <StatusBadge status={issue.status} />
                  <span className="text-xs text-slate-500">
                    {formatDate(issue.createdAt)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedIssueId(issue.id)}
                  className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Open issue
                </button>
              </article>
            ))
          ) : (
            <EmptyIssues search={search} />
          )}
        </div>

        <div className="hidden lg:block">
          <table className="w-full table-fixed text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="w-[30%] px-5 py-3">Issue</th>
                <th className="w-[18%] px-5 py-3">Student</th>
                <th className="w-[12%] px-5 py-3">Priority</th>
                <th className="w-[14%] px-5 py-3">Status</th>
                <th className="w-[16%] px-5 py-3">Assignee</th>
                <th className="w-[10%] px-5 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {issues.length ? (
                issues.map((issue) => (
                  <tr
                    key={issue.id}
                    className="transition hover:bg-slate-50/60"
                  >
                    <td className="px-5 py-3">
                      <p className="text-[11px] font-medium text-slate-400">
                        {issue.displayId} · {formatLabel(issue.category)}
                      </p>
                      <p className="mt-0.5 truncate font-medium text-slate-900">
                        {issue.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {formatDate(issue.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="truncate font-medium text-slate-800">
                        {issue.student.name}
                      </p>
                      {issue.student.email && (
                        <p className="truncate text-xs text-slate-500">
                          {issue.student.email}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <PriorityBadge priority={issue.priority} />
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={issue.status} />
                    </td>
                    <td className="truncate px-5 py-3 text-slate-600">
                      {getAssigneeLabel(issue)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedIssueId(issue.id)}
                        aria-label={`Open issue ${issue.displayId}`}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#DCE4EE] bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6}>
                    <EmptyIssues search={search} />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalCount > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:px-5">
            <p className="text-xs text-slate-500">
              Showing {(safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, totalCount)} of {totalCount} issues
            </p>
            <div className="flex items-center gap-2">
              <label
                htmlFor="issue-page-size"
                className="text-xs text-slate-500"
              >
                Rows
              </label>
              <select
                id="issue-page-size"
                value={pageSize}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setCurrentPage(1);
                }}
                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                className="cursor-pointer rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Previous
              </button>
              <span className="text-xs text-slate-500 tabular-nums">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
                className="cursor-pointer rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      <Modal
        open={Boolean(selectedIssueId)}
        onClose={() => setSelectedIssueId(undefined)}
        title={selectedIssue?.title ?? 'Issue details'}
        description={
          selectedIssue
            ? `${selectedIssue.displayId} · reported ${formatDate(selectedIssue.createdAt)}`
            : undefined
        }
        maxWidthClass="max-w-3xl"
      >
        {detailQuery.isLoading && !selectedIssue ? (
          <div className="flex items-center justify-center py-12 text-sm text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#0070BB]" />
            Loading issue details...
          </div>
        ) : detailQuery.isError && !selectedIssue ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-5 text-sm text-rose-700">
            <div className="flex items-center justify-between gap-3">
              <span>
                {getApiErrorMessage(
                  detailQuery.error,
                  'Failed to load issue details.'
                )}
              </span>
              <button
                type="button"
                onClick={() => detailQuery.refetch()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-700"
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </button>
            </div>
          </div>
        ) : (
          selectedIssue && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={selectedIssue.status} />
                <PriorityBadge priority={selectedIssue.priority} />
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium capitalize text-slate-600">
                  {formatLabel(selectedIssue.category)}
                </span>
                {detailQuery.isFetching && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <section className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center gap-2">
                    <UserRound className="h-4 w-4 text-slate-400" />
                    <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                      Reported by
                    </h3>
                  </div>
                  <p className="mt-2 text-sm font-medium text-slate-900">
                    {selectedIssue.student.name}
                  </p>
                  {selectedIssue.student.email && (
                    <p className="mt-0.5 break-all text-xs text-slate-500">
                      {selectedIssue.student.email}
                    </p>
                  )}
                </section>

                <section className="rounded-xl border border-slate-200 p-4">
                  <IssueAssigneeControl
                    key={`${selectedIssue.id}-${selectedIssue.assignee?.id ?? 'unassigned'}`}
                    currentAssigneeId={selectedIssue.assignee?.id ?? ''}
                    currentAssigneeName={selectedIssue.assignee?.name ?? ''}
                    adminOptions={adminOptions}
                    adminMap={adminMap}
                    isLocked={
                      selectedIssue.status === 'closed' ||
                      selectedIssue.status === 'resolved'
                    }
                    isAssigning={assignMutation.isPending}
                    disabled={isAnyMutationPending}
                    onAssign={handleAssignIssue}
                  />
                </section>
              </div>

              <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                  Issue description
                </h3>
                <p className="text-sm leading-relaxed whitespace-pre-wrap text-slate-800">
                  {selectedIssue.description || 'No description provided.'}
                </p>
              </section>

              <section className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Resolution
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Track progress and record how the report was addressed.
                    </p>
                  </div>
                  {selectedIssue.status === 'in_progress' && (
                    <Clock3 className="h-4 w-4 shrink-0 text-amber-600" />
                  )}
                </div>

                {selectedIssue.resolutionNote ? (
                  <div className="mt-3 rounded-lg bg-emerald-50 p-3">
                    <p className="text-[11px] font-semibold tracking-wide text-emerald-800 uppercase">
                      Resolution note
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-emerald-900">
                      {selectedIssue.resolutionNote}
                    </p>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    No resolution note has been added.
                  </p>
                )}

                {['open', 'assigned'].includes(selectedIssue.status) && (
                  <button
                    type="button"
                    disabled={isAnyMutationPending}
                    onClick={() => handleStatusChange('in_progress')}
                    className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {statusMutation.isPending && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    Start working
                  </button>
                )}

                {selectedIssue.status === 'in_progress' && (
                  <IssueResolutionForm
                    key={`${selectedIssue.id}-${selectedIssue.updatedAt ?? ''}`}
                    initialNote={selectedIssue.resolutionNote}
                    isResolving={resolveMutation.isPending}
                    isUpdatingStatus={statusMutation.isPending}
                    disabled={isAnyMutationPending}
                    onResolve={handleResolveIssue}
                    onReopen={() => handleStatusChange('open')}
                  />
                )}

                {selectedIssue.status === 'resolved' && (
                  <button
                    type="button"
                    disabled={isAnyMutationPending}
                    onClick={() => handleStatusChange('closed')}
                    className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0070BB] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#005A99] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {statusMutation.isPending && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    Close issue
                  </button>
                )}

                {selectedIssue.status === 'closed' && (
                  <p className="mt-3 text-xs font-medium text-slate-500">
                    This issue is closed.
                  </p>
                )}
              </section>

              <div className="flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-4 text-[11px] text-slate-500">
                <span>Created: {formatDate(selectedIssue.createdAt)}</span>
                <span>Last updated: {formatDate(selectedIssue.updatedAt)}</span>
              </div>
            </div>
          )
        )}
      </Modal>
    </div>
  );
}

function IssueAssigneeControl({
  currentAssigneeId,
  currentAssigneeName,
  adminOptions,
  adminMap,
  isLocked,
  isAssigning,
  disabled,
  onAssign,
}: {
  currentAssigneeId: string;
  currentAssigneeName: string;
  adminOptions: { id: string; name: string; email: string }[];
  adminMap: Map<string, { id: string; name: string; email: string }>;
  isLocked: boolean;
  isAssigning: boolean;
  disabled: boolean;
  onAssign: (assigneeId: string) => void;
}) {
  const [selectedAdminId, setSelectedAdminId] = useState(currentAssigneeId);
  const canSubmit =
    !isLocked &&
    !disabled &&
    Boolean(selectedAdminId) &&
    selectedAdminId !== currentAssigneeId;

  const assignedLabel = currentAssigneeId
    ? adminMap.get(currentAssigneeId)?.name ||
      currentAssigneeName ||
      'Assigned admin'
    : '';

  return (
    <div>
      <label
        htmlFor="issue-assignee"
        className="text-xs font-semibold tracking-wide text-slate-500 uppercase"
      >
        Assign to admin
      </label>
      <div className="mt-2 flex items-center gap-2">
        <select
          id="issue-assignee"
          value={selectedAdminId}
          disabled={isLocked || disabled}
          onChange={(event) => setSelectedAdminId(event.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#0070BB] focus:outline-none disabled:bg-slate-50 disabled:text-slate-500"
        >
          <option value="" disabled>
            Select an admin...
          </option>
          {currentAssigneeId && !adminMap.has(currentAssigneeId) && (
            <option value={currentAssigneeId}>
              {currentAssigneeName || 'Assigned admin'}
            </option>
          )}
          {adminOptions.map((admin) => (
            <option key={admin.id} value={admin.id}>
              {admin.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={!canSubmit}
          onClick={() => onAssign(selectedAdminId)}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0070BB] px-3 py-2 text-xs font-medium text-white transition hover:bg-[#005A99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isAssigning && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {isAssigning
            ? 'Assigning...'
            : currentAssigneeId
              ? 'Update'
              : 'Assign'}
        </button>
      </div>
      <p className="mt-1.5 text-[11px] text-slate-500">
        {assignedLabel
          ? `Currently assigned to ${assignedLabel}.`
          : 'Select an admin and click Assign.'}
      </p>
    </div>
  );
}

function IssueResolutionForm({
  initialNote,
  isResolving,
  isUpdatingStatus,
  disabled,
  onResolve,
  onReopen,
}: {
  initialNote: string;
  isResolving: boolean;
  isUpdatingStatus: boolean;
  disabled: boolean;
  onResolve: (note: string) => void;
  onReopen: () => void;
}) {
  const [note, setNote] = useState(initialNote);
  const trimmedLength = note.trim().length;
  const isTooShort =
    trimmedLength > 0 && trimmedLength < MIN_RESOLUTION_NOTE_LENGTH;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) {
      toast.error('Please enter a resolution note before resolving this issue.');
      return;
    }
    if (trimmed.length < MIN_RESOLUTION_NOTE_LENGTH) {
      toast.error(
        `Resolution note must be at least ${MIN_RESOLUTION_NOTE_LENGTH} characters.`
      );
      return;
    }
    if (trimmed.length > MAX_RESOLUTION_NOTE_LENGTH) {
      toast.error(
        `Resolution note must not exceed ${MAX_RESOLUTION_NOTE_LENGTH} characters.`
      );
      return;
    }
    onResolve(trimmed);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3">
      <label
        htmlFor="issue-resolution-note"
        className="block text-xs font-medium text-slate-700"
      >
        Resolution note <span className="text-rose-600">*</span>
      </label>
      <textarea
        id="issue-resolution-note"
        rows={3}
        maxLength={MAX_RESOLUTION_NOTE_LENGTH}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="Describe the fix or action taken (minimum 5 characters)..."
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0070BB] focus:ring-2 focus:ring-[#0070BB]/15 focus:outline-none"
      />
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className={isTooShort ? 'font-medium text-rose-600' : 'text-slate-500'}>
          {isTooShort
            ? `Enter at least ${MIN_RESOLUTION_NOTE_LENGTH} characters (${MIN_RESOLUTION_NOTE_LENGTH - trimmedLength} more needed).`
            : `Minimum ${MIN_RESOLUTION_NOTE_LENGTH} characters required.`}
        </span>
        <span className="tabular-nums text-slate-400">
          {trimmedLength} / {MAX_RESOLUTION_NOTE_LENGTH}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={disabled}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0070BB] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#005A99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isResolving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {isResolving ? 'Resolving...' : 'Mark resolved'}
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={onReopen}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUpdatingStatus && (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          )}
          Move back to open
        </button>
      </div>
    </form>
  );
}

function FilterSelect<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: string) => void;
  options: { value: T; label: string }[];
}) {
  const id = `issue-filter-${label.toLowerCase().replaceAll(' ', '-')}`;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 focus:border-[#0070BB] focus:outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function EmptyIssues({ search }: { search: string }) {
  return (
    <div className="px-5 py-12 text-center">
      <LifeBuoy className="mx-auto h-7 w-7 text-slate-300" />
      <p className="mt-2 text-sm font-medium text-slate-700">
        No issues match your filters
      </p>
      <p className="mt-1 text-xs text-slate-500">
        {search
          ? 'Try another search term or adjust your filters.'
          : 'Try adjusting the selected filters.'}
      </p>
    </div>
  );
}
