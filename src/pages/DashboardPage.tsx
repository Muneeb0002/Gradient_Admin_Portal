import { Link } from 'react-router-dom';
import {
  ArrowRight,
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
    <div className="space-y-6">
      {/* Quick Actions Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Quick Actions
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Manage admins, monitor student activity, or send announcements.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admins"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-teal-600 to-cyan-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:from-teal-700 hover:to-cyan-700"
          >
            <UserPlus className="h-4 w-4" />
            <span>Add Admin</span>
          </Link>
          <Link
            to="/broadcast"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Megaphone className="h-4 w-4 text-teal-600" />
            <span>Send Broadcast</span>
          </Link>
        </div>
      </div>

      {/* 3 KPI Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Total Admins"
          value={mockAdmins.length}
          subtitle="Active super & sub admins"
          icon={UserCog}
          accentClass="bg-teal-50 text-teal-600"
        />
        <StatCard
          label="Total Students / Users"
          value={mockUsers.length}
          subtitle="Registered learners on app"
          icon={Users}
          accentClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          label="Total AI Chats"
          value={mockHistory.length}
          subtitle="Chat & quiz interactions"
          icon={MessageSquareText}
          accentClass="bg-amber-50 text-amber-600"
        />
      </div>

      {/* Weekly Activity Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Weekly AI Usage
            </h2>
            <p className="text-xs text-slate-500">
              Sample AI queries & active students over the last 7 days
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            Sample Data
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={mockWeeklyActivity}
              margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient id="chatsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0d9488" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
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
                  borderRadius: '0.75rem',
                  borderColor: '#e2e8f0',
                  fontSize: '0.75rem',
                }}
              />
              <Area
                type="monotone"
                dataKey="chats"
                name="AI Chats"
                stroke="#0d9488"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#chatsGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity: Users + AI Queries */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent 5 Users */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Users
            </h2>
            <Link
              to="/users"
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-600 hover:text-teal-700"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3 text-right">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentUsers.map((user) => (
                  <tr key={user.id ?? user.email} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {[user.firstName, user.lastName].filter(Boolean).join(' ') ||
                        user.username}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{user.email}</td>
                    <td className="px-5 py-3 text-right text-xs text-slate-500">
                      {formatShortDate(user.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent AI Queries */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Recent AI Queries
            </h2>
            <Link
              to="/history"
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-600 hover:text-teal-700"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Mode</th>
                  <th className="px-5 py-3">Query</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentQueries.map((item) => (
                  <tr key={item.id ?? item.createdAt} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3 font-medium text-slate-900">
                      @{item.username}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                          item.mode === 'quiz'
                            ? 'bg-purple-50 text-purple-700'
                            : 'bg-sky-50 text-sky-700'
                        }`}
                      >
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
