import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Megaphone,
  MessageSquareText,
  UserCog,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LogoLoader } from '../components/common/LogoLoader';
import { StatCard } from '../components/common/StatCard';
import { DashboardAnalyticsPreview } from '../components/dashboard/DashboardAnalyticsPreview';
import {
  useFetchAdminList,
  useFetchHistoryList,
  useFetchUsersList,
} from '../hooks/useFetchList';

function formatShortDate(iso?: string) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function DashboardPage() {
  const {
    data: adminsData,
    isLoading: adminsLoading,
    isError: adminsError,
    error: adminsErr,
  } = useFetchAdminList();
  const {
    data: usersData,
    isLoading: usersLoading,
    isError: usersError,
    error: usersErr,
  } = useFetchUsersList();
  const {
    data: historyData,
    isLoading: historyLoading,
    isError: historyError,
    error: historyErr,
  } = useFetchHistoryList();

  const weeklyActivity = useMemo(() => {
    const historyList = historyData?.data ?? [];
    const days: { key: string; day: string; chats: number }[] = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const day = d.toLocaleDateString('en-US', { weekday: 'short' });
      days.push({ key, day, chats: 0 });
    }

    const dayMap = new Map(days.map((d) => [d.key, d]));
    for (const item of historyList) {
      if (!item.createdAt) continue;
      const key = new Date(item.createdAt).toISOString().slice(0, 10);
      const bucket = dayMap.get(key);
      if (bucket) {
        bucket.chats += 1;
      }
    }

    return days.map(({ day, chats }) => ({ day, chats }));
  }, [historyData?.data]);

  if (adminsLoading || usersLoading || historyLoading) {
    return <LogoLoader />;
  }

  if (adminsError || usersError || historyError) {
    const message =
      adminsErr?.message ||
      usersErr?.message ||
      historyErr?.message ||
      'Failed to load dashboard data.';
    return (
      <div className="mx-auto max-w-7xl rounded-xl border border-rose-200 bg-rose-50 px-5 py-6 text-sm text-rose-700">
        {message}
      </div>
    );
  }

  const totalAdmins = adminsData?.total ?? adminsData?.data?.length ?? 0;
  const totalUsers = usersData?.total ?? usersData?.data?.length ?? 0;
  const totalHistory = historyData?.total ?? historyData?.data?.length ?? 0;

  const recentUsers = (usersData?.data ?? []).slice(0, 5);
  const recentQueries = (historyData?.data ?? []).slice(0, 5);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Compact Header Action Row */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Overview</h2>
          <p className="text-xs text-slate-500">
            Platform summary across administrators, students, and AI logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/broadcast"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Megaphone className="h-3.5 w-3.5 text-slate-500" />
            <span>Send Broadcast</span>
          </Link>
          <Link
            to="/admins"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0d9488] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#0f766e]"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Add Admin</span>
          </Link>
        </div>
      </div>

      {/* 3 Crisp KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Total Admins"
          value={totalAdmins}
          subtitle="Active accounts"
          icon={UserCog}
        />
        <StatCard
          label="Total Students"
          value={totalUsers}
          subtitle="Registered users"
          icon={Users}
        />
        <StatCard
          label="AI Chat Logs"
          value={totalHistory}
          subtitle="Chat & quiz queries"
          icon={MessageSquareText}
        />
      </div>

      {/* Activity Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              AI Interactions
            </h3>
            <p className="text-xs text-slate-500">
              Daily query volume over the past 7 days
            </p>
          </div>
          <span className="text-xs font-medium text-slate-400">Last 7d</span>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={weeklyActivity}
              margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="chatsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0d9488" stopOpacity={0.14} />
                  <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f1f5f9"
              />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '0.5rem',
                  borderColor: '#e2e8f0',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
                  fontSize: '0.75rem',
                }}
              />
              <Area
                type="monotone"
                dataKey="chats"
                name="Queries"
                stroke="#0d9488"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#chatsGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <DashboardAnalyticsPreview />

      {/* Recent Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Students */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900">
              Recent Students
            </h3>
            <Link
              to="/users"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 transition hover:text-[#0d9488]"
            >
              <span>View all</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full table-fixed text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="w-[30%] px-5 py-2.5">Name</th>
                  <th className="w-[50%] px-5 py-2.5">Email</th>
                  <th className="w-[20%] px-5 py-2.5 text-right">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-5 py-8 text-center text-sm text-slate-500"
                    >
                      No students found.
                    </td>
                  </tr>
                ) : (
                  recentUsers.map((user) => (
                    <tr
                      key={user._id ?? user.id ?? user.email}
                      className="transition hover:bg-slate-50/60"
                    >
                      <td className="truncate px-5 py-3 font-medium text-slate-900">
                        {[user.firstName, user.lastName]
                          .filter(Boolean)
                          .join(' ') || user.email}
                      </td>
                      <td className="truncate px-5 py-3 text-slate-600">{user.email}</td>
                      <td className="px-5 py-3 text-right text-xs text-slate-500 tabular-nums">
                        {formatShortDate(user.createdAt)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent AI Queries */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900">
              Recent AI Queries
            </h3>
            <Link
              to="/history"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 transition hover:text-[#0d9488]"
            >
              <span>View all</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full table-fixed text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="w-[35%] px-5 py-2.5">User</th>
                  <th className="w-[20%] px-5 py-2.5">Mode</th>
                  <th className="w-[45%] px-5 py-2.5">Query</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentQueries.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-5 py-8 text-center text-sm text-slate-500"
                    >
                      No AI queries found.
                    </td>
                  </tr>
                ) : (
                  recentQueries.map((item) => (
                    <tr
                      key={item._id ?? item.id ?? item.createdAt}
                      className="transition hover:bg-slate-50/60"
                    >
                      <td className="truncate px-5 py-3 font-medium text-slate-900">
                        @{item.username}
                      </td>
                      <td className="truncate px-5 py-3">
                        <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 capitalize">
                          {item.mode}
                        </span>
                      </td>
                      <td className="truncate px-5 py-3 text-slate-600">
                        {item.query}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
