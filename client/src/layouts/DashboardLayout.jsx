import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  LogOut,
  Menu,
  X,
  Home,
  ShieldCheck,
} from 'lucide-react';
import { Logo } from '../components/ui/Logo';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../hooks/useAuth';
import { ROLE_LABELS, getDashboardRouteForRole } from '../constants/roles';

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const dashboardRoute = getDashboardRouteForRole(user?.role);

  const navItems = [
    { to: dashboardRoute, label: 'Dashboard', icon: LayoutDashboard },
    { to: '/profile', label: 'My Profile', icon: User },
  ];

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#142D4E] text-white p-5">
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <Logo light size="sm" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 lg:hidden cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-xl bg-white/8 border border-white/10 p-3.5 space-y-1.5">
          <p className="text-xs uppercase tracking-wider text-white/60">Signed in as</p>
          <p className="text-sm font-semibold truncate">{user?.fullName}</p>
          <div className="flex items-center gap-2 pt-0.5">
            <Badge variant="mint">{ROLE_LABELS[user?.role] || user?.role}</Badge>
          </div>
        </div>

        <nav className="space-y-1.5" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#256D85] text-white shadow-sm'
                      : 'text-white/75 hover:bg-white/8 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/75 hover:bg-white/8 hover:text-white transition-colors"
          >
            <Home className="h-4 w-4" />
            Landing Page
          </Link>
        </nav>
      </div>

      <div className="space-y-3 border-t border-white/12 pt-4">
        <div className="flex items-center gap-2 text-xs text-white/60 px-1">
          <ShieldCheck className="h-4 w-4 text-[#62B6A6]" />
          <span>Phase 1 RBAC Active</span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-200 hover:bg-rose-500/15 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F2F6FA] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#142D4E]/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw]">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-[#142D4E]/8 bg-white/90 backdrop-blur-md px-4 py-3 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#142D4E] hover:bg-[#F2F6FA] lg:hidden cursor-pointer"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs font-medium text-[#256D85]">MindBridge Workspace</p>
              <p className="text-sm font-semibold text-[#142D4E] truncate">
                {user?.institution}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/profile"
              className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-[#142D4E]/10 bg-[#F2F6FA] px-3 py-1.5 text-xs font-medium text-[#142D4E] hover:border-[#256D85]/40 transition-colors"
            >
              <User className="h-3.5 w-3.5 text-[#256D85]" />
              <span>{user?.email}</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto animate-fade-up">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
