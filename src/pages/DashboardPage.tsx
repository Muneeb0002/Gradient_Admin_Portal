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
import { StatCard } from '../components/common/StatCard';
import {
  mockAdmins,
  mockHistory,
  mockUsers,
  mockWeeklyActivity,
} from '../data/mockData';

function formatShortDate(iso?: string) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function DashboardPage() {
  const recentUsers = mockUsers.slice(0, 5);
  const recentQueries = mockHistory.slice(0, 5);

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
          value={mockAdmins.length}
          subtitle="Active accounts"
          icon={UserCog}
        />
        <StatCard
          label="Total Students"
          value={mockUsers.length}
          subtitle="Registered users"
          icon={Users}
        />
        <StatCard
          label="AI Chat Logs"
          value={mockHistory.length}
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
              data={mockWeeklyActivity}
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
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-2.5">Name</th>
                  <th className="px-5 py-2.5">Email</th>
                  <th className="px-5 py-2.5 text-right">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentUsers.map((user) => (
                  <tr
                    key={user.id ?? user.email}
                    className="transition hover:bg-slate-50/60"
                  >
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {[user.firstName, user.lastName]
                        .filter(Boolean)
                        .join(' ') || user.username}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{user.email}</td>
                    <td className="px-5 py-3 text-right text-xs text-slate-500 tabular-nums">
                      {formatShortDate(user.createdAt)}
                    </td>
                  </tr>
                ))}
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
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-medium tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-2.5">User</th>
                  <th className="px-5 py-2.5">Mode</th>
                  <th className="px-5 py-2.5">Query</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentQueries.map((item) => (
                  <tr
                    key={item.id ?? item.createdAt}
                    className="transition hover:bg-slate-50/60"
                  >
                    <td className="px-5 py-3 font-medium text-slate-900">
                      @{item.username}
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 capitalize">
                        {item.mode}
                      </span>
                    </td>
                    <td className="max-w-xs truncate px-5 py-3 text-slate-600">
                      {item.query}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
