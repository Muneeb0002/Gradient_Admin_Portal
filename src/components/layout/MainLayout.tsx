import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardList,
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
  { to: '/quizzes', label: 'Quizzes', shortLabel: 'Quizzes', icon: ClipboardList },
  { to: '/papers', label: 'Past Papers', shortLabel: 'Papers', icon: FileUp },
  { to: '/issues', label: 'Issues', shortLabel: 'Issues', icon: LifeBuoy },
  { to: '/admins', label: 'Admins', shortLabel: 'Admins', icon: UserCog },
  { to: '/users', label: 'Users', shortLabel: 'Users', icon: Users },
  { to: '/history', label: 'AI History', shortLabel: 'History', icon: MessageSquareText },
  { to: '/broadcast', label: 'Broadcast', shortLabel: 'Broadcast', icon: Megaphone },
];

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/quizzes': 'Quiz Management',
  '/papers': 'Past Papers',
  '/issues': 'Issue Management',
  '/admins': 'Administrators',
  '/users': 'Students',
  '/history': 'AI Chat Logs',
  '/broadcast': 'Broadcasts',
};

export function MainLayout() {
  const { adminEmail, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const pageTitle = PAGE_TITLES[location.pathname] ?? 'Admin Console';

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
        {/* Subtle hairline grid matching LoginPage */}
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
              className={`flex h-14 items-center border-b border-white/10 ${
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
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src={logoImg}
              alt="Gradiant"
              className="h-7 w-7 shrink-0 rounded-md object-cover ring-1 ring-slate-200 lg:hidden"
            />
            <h1 className="truncate text-sm font-semibold text-slate-900 sm:text-base">
              {pageTitle}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1">
              <div className="flex h-5 w-5 items-center justify-center rounded-sm bg-[#162032] text-[11px] font-semibold text-white">
                {(adminEmail?.[0] ?? 'A').toUpperCase()}
              </div>
              <span className="hidden text-xs font-medium text-slate-700 sm:inline">
                {adminEmail ?? 'superadmin@gradiant.app'}
              </span>
            </div>

            {/* Mobile & Tablet Logout Button */}
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
              className="cursor-pointer rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900 lg:hidden"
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
        <div className="mx-auto grid max-w-2xl grid-cols-8 gap-1">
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
