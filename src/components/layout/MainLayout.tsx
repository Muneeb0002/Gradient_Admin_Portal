import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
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
  { to: '/admins', label: 'Admins', shortLabel: 'Admins', icon: UserCog },
  { to: '/users', label: 'Users', shortLabel: 'Users', icon: Users },
  { to: '/history', label: 'AI History', shortLabel: 'History', icon: MessageSquareText },
  { to: '/broadcast', label: 'Broadcast', shortLabel: 'Broadcast', icon: Megaphone },
];

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard Overview',
  '/admins': 'Admins Management',
  '/users': 'Users / Students Management',
  '/history': 'AI Chat History Logs',
  '/broadcast': 'Broadcast Notifications',
};

export function MainLayout() {
  const { adminEmail, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const pageTitle = PAGE_TITLES[location.pathname] ?? 'Admin Portal';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900">
      {/* Desktop Fixed Sidebar (Hidden on Mobile & Tablet < lg) */}
      <aside
        className={`hidden h-full shrink-0 transition-all duration-200 lg:block ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="flex h-full flex-col justify-between overflow-hidden bg-[#162032] text-slate-100">
          <div>
            {/* Brand Header + Collapse Arrow */}
            <div
              className={`flex h-16 items-center border-b border-white/10 ${
                collapsed ? 'justify-center px-2' : 'justify-between px-4'
              }`}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <img
                  src={logoImg}
                  alt="Gradiant Logo"
                  className="h-9 w-9 shrink-0 rounded-xl object-cover ring-1 ring-[#2dd4bf]/40"
                />
                {!collapsed && (
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold tracking-tight text-white">
                      Gradiant
                    </p>
                    <p className="truncate text-[11px] font-medium text-[#5eead4]">
                      Super Admin
                    </p>
                  </div>
                )}
              </div>

              {!collapsed && (
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  aria-label="Collapse sidebar"
                  title="Collapse sidebar"
                  className="cursor-pointer rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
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
                  className="cursor-pointer rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Navigation Links */}
            <nav className="space-y-1 p-3">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  title={collapsed ? label : undefined}
                  className={({ isActive }) =>
                    `flex items-center rounded-lg py-2.5 text-sm font-medium transition ${
                      collapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
                    } ${
                      isActive
                        ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-sm'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{label}</span>}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Fixed Bottom Logout Button */}
          <div className="shrink-0 border-t border-white/10 p-3">
            <button
              type="button"
              onClick={handleLogout}
              title={collapsed ? 'Logout' : undefined}
              className={`flex w-full cursor-pointer items-center rounded-lg py-2.5 text-sm font-medium text-slate-300 transition hover:bg-rose-500/15 hover:text-rose-300 ${
                collapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
              }`}
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!collapsed && <span>Logout</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Right Column: Fixed Header + Independently Scrollable Main Content */}
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:h-16 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src={logoImg}
              alt="Gradiant Logo"
              className="h-8 w-8 shrink-0 rounded-lg object-cover ring-1 ring-teal-500/30 lg:hidden"
            />
            <h1 className="truncate text-base font-semibold text-slate-900 sm:text-xl">
              {pageTitle}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-2 rounded-full border border-teal-200/80 bg-teal-50/70 px-2.5 py-1 sm:px-3 sm:py-1.5">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-teal-600 to-cyan-600 text-xs font-semibold text-white sm:h-7 sm:w-7">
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
              aria-label="Logout"
              title="Logout"
              className="cursor-pointer rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 lg:hidden"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 pb-24 sm:p-6 sm:pb-24 lg:pb-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile & Tablet Bottom Navigation (< lg) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-30 border-t border-white/10 bg-[#162032] px-1 py-1.5 shadow-lg lg:hidden"
      >
        <div className="mx-auto grid max-w-xl grid-cols-5 gap-1">
          {NAV_ITEMS.map(({ to, shortLabel, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-medium transition ${
                  isActive
                    ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-xs'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{shortLabel}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
