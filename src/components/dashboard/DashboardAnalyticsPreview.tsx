import { useMemo, useState } from 'react';
import { Eye, GraduationCap, Loader2, RefreshCw, Target, Users } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getApiErrorMessage, getDateRangeParams } from '../../api/normalize';
import {
  useAnalyticsOverview,
  useAnalyticsPassRate,
  useAnalyticsPerformance,
  useAnalyticsSubjects,
  useStudentPerformance,
  useWeakStudents,
} from '../../hooks/useAnalytics';
import type { AnalyticsFilterParams, AnalyticsInterval } from '../../types';
import { Modal } from '../common/Modal';
import { StatCard } from '../common/StatCard';

type DatePreset = 'default' | '7' | '30' | '90' | 'custom';

const BREAKDOWN_COLORS = ['#0d9488', '#fb7185', '#94a3b8'];

function Metric({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
        {value}
      </p>
    </div>
  );
}

function PanelState({
  loading,
  error,
  onRetry,
  empty,
  emptyText,
}: {
  loading: boolean;
  error?: unknown;
  onRetry?: () => void;
  empty?: boolean;
  emptyText: string;
}) {
  if (loading) {
    return (
      <div className="flex h-60 items-center justify-center text-sm text-slate-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#0d9488]" />
        Loading analytics...
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex h-60 flex-col items-center justify-center gap-2 px-4 text-center text-sm text-rose-600">
        <p>{getApiErrorMessage(error, 'Failed to load analytics.')}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
          >
            <RefreshCw className="h-3 w-3" />
            Retry
          </button>
        )}
      </div>
    );
  }
  if (empty) {
    return (
      <div className="flex h-60 items-center justify-center px-4 text-center text-sm text-slate-500">
        {emptyText}
      </div>
    );
  }
  return null;
}

function formatAttemptDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function DashboardAnalyticsPreview() {
  const [datePreset, setDatePreset] = useState<DatePreset>('default');
  const [customFromDate, setCustomFromDate] = useState('');
  const [customToDate, setCustomToDate] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [interval, setInterval] = useState<AnalyticsInterval>('day');
  const [selectedStudentId, setSelectedStudentId] = useState<string>();

  const filterParams = useMemo<AnalyticsFilterParams>(() => {
    const params: AnalyticsFilterParams = {};
    if (subjectFilter !== 'all') {
      params.subject = subjectFilter;
    }
    if (datePreset === '7' || datePreset === '30' || datePreset === '90') {
      const range = getDateRangeParams(Number(datePreset));
      params.fromDate = range.fromDate;
      params.toDate = range.toDate;
    } else if (datePreset === 'custom') {
      if (customFromDate) params.fromDate = customFromDate;
      if (customToDate) params.toDate = customToDate;
    }
    return params;
  }, [datePreset, customFromDate, customToDate, subjectFilter]);

  const overviewQuery = useAnalyticsOverview(filterParams);
  const performanceQuery = useAnalyticsPerformance({
    ...filterParams,
    interval,
  });
  const subjectsQuery = useAnalyticsSubjects(filterParams);
  const allSubjectsQuery = useAnalyticsSubjects({});
  const passRateQuery = useAnalyticsPassRate(filterParams);
  const weakStudentsQuery = useWeakStudents({ ...filterParams, limit: 10 });
  const studentDetailQuery = useStudentPerformance(
    selectedStudentId,
    filterParams
  );

  const subjectOptions = useMemo(() => {
    const set = new Set<string>();
    for (const item of allSubjectsQuery.data ?? []) {
      if (item.subject && item.subject !== 'Unknown') {
        set.add(item.subject);
      }
    }
    for (const item of subjectsQuery.data ?? []) {
      if (item.subject && item.subject !== 'Unknown') {
        set.add(item.subject);
      }
    }
    if (subjectFilter !== 'all') {
      set.add(subjectFilter);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allSubjectsQuery.data, subjectsQuery.data, subjectFilter]);

  const overview = overviewQuery.data;
  const trendData = performanceQuery.data ?? [];
  const subjectData = subjectsQuery.data ?? [];
  const passRateData = passRateQuery.data;
  const studentRows = weakStudentsQuery.data ?? [];

  const breakdown = useMemo(() => {
    if (!passRateData) return [];
    const items = [
      { name: 'Passed', value: passRateData.passedAttempts },
      { name: 'Failed', value: passRateData.failedAttempts },
    ];
    if (passRateData.ungradedAttempts > 0) {
      items.push({ name: 'Ungraded', value: passRateData.ungradedAttempts });
    }
    return items;
  }, [passRateData]);

  const hasPassRateData = Boolean(
    passRateData &&
      (passRateData.totalAttempts > 0 ||
        passRateData.passedAttempts > 0 ||
        passRateData.failedAttempts > 0)
  );

  const selectedListStudent = studentRows.find(
    (s) => s.studentId === selectedStudentId
  );
  const studentDetail = studentDetailQuery.data;

  return (
    <section className="space-y-4" aria-labelledby="analytics-section-title">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3
              id="analytics-section-title"
              className="text-sm font-semibold text-slate-900"
            >
              Student Performance Analytics
            </h3>
            {(overviewQuery.isFetching ||
              performanceQuery.isFetching ||
              subjectsQuery.isFetching) && (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0d9488]" />
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Live quiz attempt metrics, trends, subject breakdown, and students
            needing attention.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="analytics-date-range">
            Date range
          </label>
          <select
            id="analytics-date-range"
            value={datePreset}
            onChange={(event) =>
              setDatePreset(event.target.value as DatePreset)
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 focus:border-[#0d9488] focus:outline-none"
          >
            <option value="default">Default (recent 30d)</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="custom">Custom range</option>
          </select>

          {datePreset === 'custom' && (
            <div className="flex flex-wrap items-center gap-1.5">
              <label className="sr-only" htmlFor="analytics-from-date">
                From date
              </label>
              <input
                id="analytics-from-date"
                type="date"
                value={customFromDate}
                onChange={(e) => setCustomFromDate(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#0d9488] focus:outline-none"
              />
              <span className="text-xs text-slate-400">to</span>
              <label className="sr-only" htmlFor="analytics-to-date">
                To date
              </label>
              <input
                id="analytics-to-date"
                type="date"
                value={customToDate}
                onChange={(e) => setCustomToDate(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#0d9488] focus:outline-none"
              />
            </div>
          )}

          <label className="sr-only" htmlFor="analytics-subject">
            Subject
          </label>
          <select
            id="analytics-subject"
            value={subjectFilter}
            onChange={(event) => setSubjectFilter(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 focus:border-[#0d9488] focus:outline-none"
          >
            <option value="all">All subjects</option>
            {subjectOptions.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
        </div>
      </div>

      {overviewQuery.isError ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          <span>
            {getApiErrorMessage(
              overviewQuery.error,
              'Failed to load overview metrics.'
            )}
          </span>
          <button
            type="button"
            onClick={() => overviewQuery.refetch()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-700"
          >
            <RefreshCw className="h-3 w-3" />
            Retry
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Quiz Attempts"
            value={overviewQuery.isLoading ? '—' : (overview?.totalAttempts ?? 0)}
            subtitle={
              overview && overview.ungradedAttempts > 0
                ? `${overview.ungradedAttempts} ungraded`
                : 'Total recorded'
            }
            icon={GraduationCap}
          />
          <StatCard
            label="Pass Rate"
            value={
              overviewQuery.isLoading
                ? '—'
                : `${(overview?.passRate ?? 0).toFixed(1)}%`
            }
            subtitle={
              overview
                ? `${overview.passedAttempts} passed · ${overview.failedAttempts} failed`
                : 'Graded attempts'
            }
            icon={Target}
          />
          <StatCard
            label="Average Score"
            value={
              overviewQuery.isLoading
                ? '—'
                : `${(overview?.averagePercentage ?? 0).toFixed(1)}%`
            }
            subtitle={
              overview && overview.averageMarks !== null
                ? `Avg ${overview.averageMarks.toFixed(1)} marks`
                : 'Across graded attempts'
            }
            icon={GraduationCap}
          />
          <StatCard
            label="Students Attempted"
            value={
              overviewQuery.isLoading
                ? '—'
                : (overview?.studentsWithAttempts ?? 0)
            }
            subtitle="Active test takers"
            icon={Users}
          />
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-semibold text-slate-900">
                Performance Trend
              </h4>
              <p className="text-xs text-slate-500">
                Average score and pass rate over time.
              </p>
            </div>
            <label className="sr-only" htmlFor="analytics-interval">
              Trend interval
            </label>
            <select
              id="analytics-interval"
              value={interval}
              onChange={(event) => {
                const value = event.target.value;
                if (value === 'day' || value === 'week' || value === 'month') {
                  setInterval(value);
                }
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#0d9488] focus:outline-none"
            >
              <option value="day">Daily</option>
              <option value="week">Weekly</option>
              <option value="month">Monthly</option>
            </select>
          </div>
          {performanceQuery.isLoading ||
          performanceQuery.isError ||
          trendData.length === 0 ? (
            <PanelState
              loading={performanceQuery.isLoading}
              error={performanceQuery.isError ? performanceQuery.error : undefined}
              onRetry={() => performanceQuery.refetch()}
              empty={trendData.length === 0}
              emptyText="No performance trend data for the selected filters."
            />
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trendData}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="analyticsScoreGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#0d9488"
                        stopOpacity={0.18}
                      />
                      <stop
                        offset="95%"
                        stopColor="#0d9488"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f1f5f9"
                  />
                  <XAxis
                    dataKey="period"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tickFormatter={(value: number) => `${value}%`}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value, name) => [
                      `${Number(value).toFixed(1)}%`,
                      name,
                    ]}
                    labelFormatter={(label, payload) => {
                      const point = payload?.[0]?.payload as
                        | { attemptCount?: number }
                        | undefined;
                      return point?.attemptCount !== undefined
                        ? `${label} (${point.attemptCount} attempts)`
                        : String(label);
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
                  <Area
                    type="monotone"
                    dataKey="averagePercentage"
                    name="Average score"
                    stroke="#0d9488"
                    strokeWidth={2}
                    fill="url(#analyticsScoreGradient)"
                  />
                  <Area
                    type="monotone"
                    dataKey="passRate"
                    name="Pass rate"
                    stroke="#6366f1"
                    strokeWidth={2}
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-semibold text-slate-900">
                Pass / Fail Breakdown
              </h4>
              <p className="mt-1 text-xs text-slate-500">
                {passRateData
                  ? `${passRateData.totalAttempts} total · ${passRateData.passRate.toFixed(1)}% pass rate`
                  : 'Graded and ungraded attempts.'}
              </p>
            </div>
          </div>
          {passRateQuery.isLoading ||
          passRateQuery.isError ||
          !hasPassRateData ? (
            <PanelState
              loading={passRateQuery.isLoading}
              error={passRateQuery.isError ? passRateQuery.error : undefined}
              onRetry={() => passRateQuery.refetch()}
              empty={!hasPassRateData}
              emptyText="No pass/fail attempts for the selected filters."
            />
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={58}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {breakdown.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={BREAKDOWN_COLORS[index % BREAKDOWN_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [value, 'Attempts']} />
                  <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h4 className="text-sm font-semibold text-slate-900">
            Subject Performance
          </h4>
          <p className="mt-1 text-xs text-slate-500">
            Average score and pass rate by subject.
          </p>
          {subjectsQuery.isLoading ||
          subjectsQuery.isError ||
          subjectData.length === 0 ? (
            <PanelState
              loading={subjectsQuery.isLoading}
              error={subjectsQuery.isError ? subjectsQuery.error : undefined}
              onRetry={() => subjectsQuery.refetch()}
              empty={subjectData.length === 0}
              emptyText="No subject results for the selected filters."
            />
          ) : (
            <div className="mt-3 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={subjectData}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f1f5f9"
                  />
                  <XAxis
                    dataKey="subject"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tickFormatter={(value: number) => `${value}%`}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value, name) => [
                      `${Number(value).toFixed(1)}%`,
                      name,
                    ]}
                    labelFormatter={(label, payload) => {
                      const item = payload?.[0]?.payload as
                        | { attemptCount?: number }
                        | undefined;
                      return item?.attemptCount !== undefined
                        ? `${label} (${item.attemptCount} attempts)`
                        : String(label);
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '0.75rem' }} />
                  <Bar
                    dataKey="averagePercentage"
                    name="Average score"
                    fill="#0d9488"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="passRate"
                    name="Pass rate"
                    fill="#6366f1"
                    radius={[4, 4, 0, 0]}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-4">
            <h4 className="text-sm font-semibold text-slate-900">
              Students Needing Attention
            </h4>
            <p className="mt-1 text-xs text-slate-500">
              Lowest average scores across quiz attempts.
            </p>
          </div>
          {weakStudentsQuery.isLoading ? (
            <div className="flex items-center justify-center py-12 text-sm text-slate-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#0d9488]" />
              Loading students...
            </div>
          ) : weakStudentsQuery.isError ? (
            <div className="flex flex-col items-center justify-center gap-2 px-5 py-10 text-center text-sm text-rose-600">
              <p>
                {getApiErrorMessage(
                  weakStudentsQuery.error,
                  'Failed to load weak students.'
                )}
              </p>
              <button
                type="button"
                onClick={() => weakStudentsQuery.refetch()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-700"
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </button>
            </div>
          ) : studentRows.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-2.5">Student</th>
                    <th className="px-5 py-2.5">Avg. score</th>
                    <th className="px-5 py-2.5">Attempts</th>
                    <th className="px-5 py-2.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentRows.map((student) => (
                    <tr
                      key={student.studentId || student.email}
                      className="hover:bg-slate-50/60"
                    >
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-900">
                          {student.studentName}
                        </p>
                        {student.email && (
                          <p className="text-xs text-slate-500">
                            {student.email}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3 font-medium text-rose-700 tabular-nums">
                        {student.averagePercentage.toFixed(1)}%
                      </td>
                      <td className="px-5 py-3 text-slate-600 tabular-nums">
                        {student.attemptCount}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          disabled={!student.studentId}
                          onClick={() =>
                            setSelectedStudentId(student.studentId)
                          }
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-5 py-10 text-center text-sm text-slate-500">
              No student performance records for the selected filters.
            </div>
          )}
        </div>
      </div>

      <Modal
        open={Boolean(selectedStudentId)}
        onClose={() => setSelectedStudentId(undefined)}
        title={
          studentDetail?.studentName ??
          selectedListStudent?.studentName ??
          'Student performance'
        }
        description={studentDetail?.email || selectedListStudent?.email}
        maxWidthClass="max-w-2xl"
      >
        {studentDetailQuery.isLoading ? (
          <div className="flex items-center justify-center py-12 text-sm text-slate-500">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#0d9488]" />
            Loading student performance...
          </div>
        ) : studentDetailQuery.isError || !studentDetail ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-5 text-sm text-rose-700">
            <div className="flex items-center justify-between gap-3">
              <span>
                {getApiErrorMessage(
                  studentDetailQuery.error,
                  'Failed to load student performance.'
                )}
              </span>
              <button
                type="button"
                onClick={() => studentDetailQuery.refetch()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-700"
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <Metric
                label="Attempts"
                value={studentDetail.summary.totalAttempts}
              />
              <Metric
                label="Average score"
                value={`${studentDetail.summary.averagePercentage.toFixed(1)}%`}
              />
              <Metric
                label="Pass rate"
                value={`${studentDetail.summary.passRate.toFixed(1)}%`}
              />
            </div>

            {studentDetail.summary.averageMarks !== null && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                Average marks:{' '}
                <span className="font-semibold text-slate-900">
                  {studentDetail.summary.averageMarks.toFixed(1)}
                </span>
              </div>
            )}

            {studentDetail.subjects.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-slate-900">
                  Subject-wise performance
                </h4>
                <div className="grid gap-2 sm:grid-cols-2">
                  {studentDetail.subjects.map((sub) => (
                    <div
                      key={sub.subject}
                      className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-800">
                          {sub.subject}
                        </p>
                        <p className="text-xs text-slate-500">
                          {sub.attemptCount} attempts ·{' '}
                          {sub.passRate.toFixed(0)}% pass
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-slate-900 tabular-nums">
                        {sub.averagePercentage.toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-900">
                Recent attempts
              </h4>
              {studentDetail.recentAttempts.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-500">
                  No recent attempts found.
                </p>
              ) : (
                studentDetail.recentAttempts.map((attempt) => (
                  <div
                    key={attempt.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        {attempt.quizTitle}
                      </p>
                      <p className="text-xs text-slate-500">
                        {attempt.subject || 'General'}
                        {attempt.submittedAt
                          ? ` · ${formatAttemptDate(attempt.submittedAt)}`
                          : ''}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-slate-800 tabular-nums">
                        {attempt.percentage.toFixed(1)}%
                        {attempt.marksObtained !== null &&
                        attempt.marksObtained !== undefined &&
                        attempt.totalMarks !== null &&
                        attempt.totalMarks !== undefined
                          ? ` (${attempt.marksObtained}/${attempt.totalMarks})`
                          : ''}
                      </p>
                      <p
                        className={`text-xs font-medium ${
                          attempt.passed === true
                            ? 'text-emerald-700'
                            : attempt.passed === false
                              ? 'text-rose-700'
                              : 'text-slate-500'
                        }`}
                      >
                        {attempt.passed === true
                          ? 'Passed'
                          : attempt.passed === false
                            ? 'Failed'
                            : attempt.status || 'Ungraded'}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
