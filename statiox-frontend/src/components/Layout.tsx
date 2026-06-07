import { useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  Clock,
  Package,
  BarChart2,
  HelpCircle,
  KeyRound,
  LogOut,
  Box,
} from 'lucide-react';
import { getProfile } from '../api/auth';
import { getPendingApprovals } from '../api/requests';
import { useAuthStore } from '../store/authStore';

type NavItem = {
  name: string;
  href: string;
  icon: React.ElementType;
  end?: boolean;
  badge?: number;
};

export default function Layout() {
  const { user, setUser, logout } = useAuthStore();
  const navigate = useNavigate();

  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: getProfile,
    staleTime: 5 * 60 * 1000,
  });

  const { data: pendingApprovals } = useQuery({
    queryKey: ['pending-approvals'],
    queryFn: getPendingApprovals,
    staleTime: 30 * 1000,
  });

  useEffect(() => {
    if (profile) setUser(profile);
  }, [profile, setUser]);

  const isManager = (profile ?? user)?.role === 'MANAGER';
  const pendingCount = pendingApprovals?.length ?? 0;

  const navItems: NavItem[] = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard, end: true },
    { name: 'My Requests', href: '/my-requests', icon: FileText },
    { name: 'New Request', href: '/requests/new', icon: PlusCircle },
    { name: 'Pending Approvals', href: '/pending-approvals', icon: Clock, badge: pendingCount },
    { name: 'Inventory', href: '/inventory', icon: Package },
    ...(isManager ? [{ name: 'Reports', href: '/reports', icon: BarChart2 }] : []),
    { name: 'Change Password', href: '/change-password', icon: KeyRound },
    { name: 'Help', href: '/help', icon: HelpCircle },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-60 bg-slate-900 flex flex-col shrink-0">
        {/* Logo */}
        <div className="px-5 py-6 flex items-center gap-3 border-b border-slate-700">
          <Box className="text-violet-400 w-7 h-7 shrink-0" />
          <span className="text-white font-bold text-lg tracking-tight">StatioX</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span className="flex-1">{item.name}</span>
              {(item.badge ?? 0) > 0 && (
                <span className="bg-violet-400 text-slate-900 text-xs font-bold px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User info + Logout */}
        <div className="px-4 py-4 border-t border-slate-700">
          <p className="text-slate-200 text-sm font-medium truncate">
            {(profile ?? user)?.fullName ?? '—'}
          </p>
          <p className="text-slate-500 text-xs truncate mt-0.5">
            {(profile ?? user)?.role?.replace(/_/g, ' ')}
          </p>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mt-3 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
