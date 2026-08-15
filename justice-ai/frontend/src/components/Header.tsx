import React from 'react';
import { useAuth } from '../store/AuthContext';
import { Scale, LogOut, User as UserIcon, ShieldAlert } from 'lucide-react';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 text-white flex items-center justify-between px-6 shrink-0 shadow-md">
      {/* Brand & Court title */}
      <div className="flex items-center gap-3">
        <div className="p-2 bg-indigo-600 rounded-lg text-white shadow-inner">
          <Scale className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-base tracking-wide text-white">JusticeAI</h1>
            <span className="bg-indigo-900/80 text-indigo-300 text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded border border-indigo-700/50">
              Judicial Decision Support
            </span>
          </div>
          <p className="text-xs text-slate-400">High Court Case Backlog Reduction & Prioritization System</p>
        </div>
      </div>

      {/* Mandatory Non-Autonomous Disclaimer Notice */}
      <div className="hidden lg:flex items-center gap-2 bg-amber-950/60 border border-amber-800/60 px-3 py-1.5 rounded-lg text-xs text-amber-200">
        <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
        <span>Decision-Support System — AI Outputs Require Human Judicial Approval</span>
      </div>

      {/* User Profile & Logout */}
      {user && (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-indigo-400 font-bold text-xs">
              {user.name.charAt(0)}
            </div>
            <div className="text-right hidden sm:block">
              <div className="text-xs font-semibold text-white">{user.name}</div>
              <div className="text-[11px] text-indigo-400 font-medium">{user.role}</div>
            </div>
          </div>

          <button
            onClick={logout}
            title="Logout"
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      )}
    </header>
  );
};
