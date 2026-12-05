import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareText,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import logoImg from '../../assets/logo.jpg';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admins', label: 'Admins', icon: UserCog },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/history', label: 'AI History', icon: MessageSquareText },
  { to: '/broadcast', label: 'Broadcast', icon: Megaphone },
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const pageTitle = PAGE_TITLES[location.pathname] ?? 'Admin Portal';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const renderSidebar = (isCollapsed: boolean, isMobile = false) => (
    <div className="flex h-full flex-col justify-between overflow-hidden bg-[#162032] text-slate-100">
      <div>
        {/* Brand Header + Arrow Toggle */}
        <div
          className={`flex h-16 items-center border-b border-white/10 ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <img
              src={logoImg}
              alt="Gradiant Logo"
              className="h-9 w-9 shrink-0 rounded-xl object-cover ring-1 ring-[#2dd4bf]/40"
            />
            {!isCollapsed && (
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

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            !isCollapsed && (
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="cursor-pointer rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Expand Arrow when collapsed */}
        {!isMobile && isCollapsed && (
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
              title={isCollapsed ? label : undefined}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center rounded-lg py-2.5 text-sm font-medium transition ${
                  isCollapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
                } ${
                  isActive
                    ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!isCollapsed && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Fixed Bottom Logout Button */}
      <div className="shrink-0 border-t border-white/10 p-3">
        <button
          type="button"
          onClick={handleLogout}
          title={isCollapsed ? 'Logout' : undefined}
          className={`flex w-full cursor-pointer items-center rounded-lg py-2.5 text-sm font-medium text-slate-300 transition hover:bg-rose-500/15 hover:text-rose-300 ${
            isCollapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900">
      {/* Desktop Fixed Sidebar (Collapsible, Non-Scrolling) */}
      <aside
        className={`hidden h-full shrink-0 transition-all duration-200 lg:block ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {renderSidebar(collapsed)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 h-full w-64 shrink-0">
            {renderSidebar(false, true)}
          </aside>
        </div>
      )}

      {/* Right Column: Fixed Header + Independently Scrollable Main Content */}
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-semibold text-slate-900 sm:text-xl">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 rounded-full border border-teal-200/80 bg-teal-50/70 px-3 py-1.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-teal-600 to-cyan-600 text-xs font-semibold text-white">
              {(adminEmail?.[0] ?? 'A').toUpperCase()}
            </div>
            <span className="hidden text-xs font-medium text-slate-700 sm:inline">
              {adminEmail ?? 'superadmin@gradiant.app'}
            </span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
