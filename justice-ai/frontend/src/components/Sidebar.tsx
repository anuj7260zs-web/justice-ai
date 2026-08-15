import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { LayoutDashboard, Briefcase, Calendar, BarChart3, Settings, ShieldCheck, FilePlus } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user } = useAuth();
  const role = user?.role || 'Judge';

  const menuItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['Judge', 'Court Clerk', 'Court Administrator', 'System Administrator'] },
    { label: 'Pending Cases', path: '/cases', icon: Briefcase, roles: ['Judge', 'Court Clerk', 'Court Administrator', 'System Administrator'] },
    { label: 'Create New Case', path: '/cases/new', icon: FilePlus, roles: ['Court Clerk', 'Court Administrator', 'System Administrator'] },
    { label: 'Smart Scheduling', path: '/scheduling', icon: Calendar, roles: ['Judge', 'Court Clerk', 'Court Administrator', 'System Administrator'] },
    { label: 'Backlog Analytics', path: '/analytics', icon: BarChart3, roles: ['Judge', 'Court Administrator', 'System Administrator'] },
    { label: 'Audit Trail', path: '/audit-logs', icon: ShieldCheck, roles: ['Judge', 'Court Administrator', 'System Administrator'] },
    { label: 'System Settings', path: '/admin', icon: Settings, roles: ['Court Administrator', 'System Administrator'] },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col shrink-0">
      <div className="p-4 border-b border-slate-800/80">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Court Workspace</div>
        <div className="text-xs font-semibold text-white truncate mt-0.5">High Court — Appellate Division</div>
      </div>

      <nav className="p-3 space-y-1 flex-1 overflow-y-auto custom-scrollbar">
        {menuItems
          .filter((item) => item.roles.includes(role))
          .map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition ${
                    isActive
                      ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                      : 'hover:bg-slate-800/80 hover:text-white text-slate-300'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
      </nav>

      {/* Demo dataset status indicator */}
      <div className="p-3.5 m-3 bg-slate-800/60 rounded-xl border border-slate-700/60 text-xs">
        <div className="flex items-center gap-2 text-indigo-400 font-semibold mb-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Demo Environment</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-tight">
          Operating with synthetic legal dataset. Not real court records.
        </p>
      </div>
    </aside>
  );
};
