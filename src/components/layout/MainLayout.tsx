import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  FileUp,
  LifeBuoy,
  LayoutDashboard,
  LogOut,
  Megaphone,
  MessageSquareText,
  UserCog,
  Users,
} from 'lucide-react';
import logoImg from '../../assets/logo.jpg';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { to: '/papers', label: 'Past Papers', shortLabel: 'Papers', icon: FileUp },
  { to: '/issues', label: 'Issues', shortLabel: 'Issues', icon: LifeBuoy },
  { to: '/admins', label: 'Admins', shortLabel: 'Admins', icon: UserCog },
  { to: '/users', label: 'Users', shortLabel: 'Users', icon: Users },
  { to: '/history', label: 'AI History', shortLabel: 'History', icon: MessageSquareText },
  { to: '/broadcast', label: 'Broadcast', shortLabel: 'Broadcast', icon: Megaphone },
];

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': {
    title: 'Dashboard',
    subtitle: 'Overview of platform activity and performance',
  },
  '/papers': {
    title: 'Past Papers',
    subtitle: 'Upload and manage past paper files',
  },
  '/issues': {
    title: 'Issue Management',
    subtitle: 'Track, assign, and resolve student issues',
  },
  '/admins': {
    title: 'Administrators',
    subtitle: 'Manage console administrator accounts',
  },
  '/users': {
    title: 'Students',
    subtitle: 'Browse and search registered students',
  },
  '/history': {
    title: 'AI Chat Logs',
    subtitle: 'Review student questions and AI responses',
  },
  '/broadcast': {
    title: 'Broadcasts',
    subtitle: 'Send push notifications to students',
  },
};

function toTitleCase(value: string): string {
  return value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

export function MainLayout() {
  const { adminEmail, adminUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const pageMeta = PAGE_META[location.pathname] ?? {
    title: 'Admin Console',
    subtitle: 'Gradiant management workspace',
  };

  const fullName = [adminUser?.firstName, adminUser?.lastName]
    .filter(Boolean)
    .join(' ')
    .trim();
  const emailPrefix = adminEmail?.split('@')[0] ?? '';
  const displayName = fullName
    ? toTitleCase(fullName)
    : emailPrefix
      ? toTitleCase(emailPrefix.replace(/[._-]+/g, ' '))
      : 'Admin';

  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'A';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="fixed inset-0 flex h-dvh min-h-0 w-full overflow-hidden bg-slate-50 text-slate-900">
      {/* Desktop Fixed Sidebar (Hidden on Mobile & Tablet < lg) */}
      <aside
        className={`relative hidden h-full shrink-0 border-r border-slate-800/60 bg-[#162032] transition-all duration-200 lg:block ${
          collapsed ? 'w-[72px]' : 'w-60'
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />

        <div className="relative flex h-full flex-col justify-between overflow-hidden text-slate-100">
          <div>
            {/* Brand Header + Collapse Arrow */}
            <div
              className={`flex h-16 items-center border-b border-white/10 ${
                collapsed ? 'justify-center px-2' : 'justify-between px-4'
              }`}
            >
              <div className="flex items-center gap-2.5 overflow-hidden">
                <img
                  src={logoImg}
                  alt="Gradiant"
                  className="h-8 w-8 shrink-0 rounded-lg object-cover ring-1 ring-white/15"
                />
                {!collapsed && (
                  <span className="truncate text-sm font-semibold tracking-tight text-white">
                    Gradiant
                  </span>
                )}
              </div>

              {!collapsed && (
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  aria-label="Collapse sidebar"
                  title="Collapse sidebar"
                  className="cursor-pointer rounded-md p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Expand Arrow when collapsed */}
            {collapsed && (
              <div className="flex justify-center border-b border-white/10 py-2">
                <button
                  type="button"
                  onClick={() => setCollapsed(false)}
                  aria-label="Expand sidebar"
                  title="Expand sidebar"
                  className="cursor-pointer rounded-md p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Navigation Links */}
            <nav className="space-y-0.5 p-2.5">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  title={collapsed ? label : undefined}
                  className={({ isActive }) =>
                    `group flex items-center rounded-md py-2 text-[13px] font-medium transition ${
                      collapsed ? 'justify-center px-2' : 'gap-3 px-3'
                    } ${
                      isActive
                        ? 'bg-white/10 text-white'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive
                            ? 'text-[#2dd4bf]'
                            : 'text-slate-400 group-hover:text-slate-200'
                        }`}
                      />
                      {!collapsed && <span className="truncate">{label}</span>}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Fixed Bottom Logout Button */}
          <div className="shrink-0 border-t border-white/10 p-2.5">
            <button
              type="button"
              onClick={handleLogout}
              title={collapsed ? 'Sign out' : undefined}
              className={`flex w-full cursor-pointer items-center rounded-md py-2 text-[13px] font-medium text-slate-400 transition hover:bg-white/5 hover:text-white ${
                collapsed ? 'justify-center px-2' : 'gap-3 px-3'
              }`}
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!collapsed && <span>Sign out</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Right Column: Fixed Header + Independently Scrollable Main Content */}
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200/80 bg-white px-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={logoImg}
              alt="Gradiant"
              className="h-8 w-8 shrink-0 rounded-lg object-cover ring-1 ring-slate-200 lg:hidden"
            />
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold tracking-tight text-slate-900">
                {pageMeta.title}
              </h1>
              <p className="hidden truncate text-xs text-slate-500 sm:block">
                {pageMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-slate-50/70 py-1 pr-3.5 pl-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#162032] to-[#0d9488] text-xs font-semibold text-white ring-2 ring-white">
                {initials}
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white"
                />
              </div>
              <div className="hidden min-w-0 flex-col leading-tight sm:flex">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-xs font-semibold text-slate-900">
                    {displayName}
                  </span>
                  <span className="rounded-full bg-[#0d9488]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#0f766e]">
                    Admin
                  </span>
                </div>
                {adminEmail && (
                  <span className="truncate text-[11px] text-slate-500">
                    {adminEmail}
                  </span>
                )}
              </div>
            </div>

            {/* Mobile & Tablet Logout Button */}
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
              className="cursor-pointer rounded-full border border-slate-200 bg-white p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900 lg:hidden"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="scrollbar-hidden min-h-0 flex-1 overflow-y-auto p-4 pb-24 sm:p-6 sm:pb-24 lg:pb-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile & Tablet Bottom Navigation (< lg) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-30 border-t border-white/10 bg-[#162032] px-1 py-1.5 lg:hidden"
      >
        <div className="mx-auto grid max-w-2xl grid-cols-7 gap-1">
          {NAV_ITEMS.map(({ to, shortLabel, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 rounded-md px-0.5 py-1.5 text-[10px] font-medium transition sm:px-1 sm:text-[11px] ${
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#2dd4bf]' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{shortLabel}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
