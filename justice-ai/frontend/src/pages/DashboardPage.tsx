import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { DashboardKPIs } from '../types';
import { Briefcase, AlertTriangle, Calendar, FileText, CheckCircle2, Clock, Scale } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardKPIs | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    api.getDashboardStatistics()
      .then((res) => setData(res))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return <div className="p-8 text-center text-slate-500 font-medium">Loading Court Backlog Dashboard...</div>;
  }

  // Charts data formatting
  const caseAgingData = Object.entries(data.case_aging || {}).map(([range, count]) => ({ range, count }));
  const caseTypeData = Object.entries(data.cases_by_type || {}).map(([type, count]) => ({ type, count }));
  
  const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Court Administration & Backlog Dashboard</h2>
          <p className="text-xs text-slate-500 mt-0.5">Real-time judicial analytics, case aging, and prioritization KPIs</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs bg-indigo-50 text-indigo-700 font-medium px-3 py-1.5 rounded-lg border border-indigo-200 flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5" /> High Court Bench — Commercial Division
          </span>
        </div>
      </div>

      {/* Top Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Total Pending Cases</span>
            <Briefcase className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{data.total_pending_cases.toLocaleString()}</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-600" />
            <span>Cases &gt; 5 Years: <strong>{data.cases_older_than_5_yrs}</strong></span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>High Priority Cases</span>
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{data.high_priority_cases.toLocaleString()}</div>
          <div className="text-[11px] text-red-600 font-medium">Require Urgent Scheduling</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Upcoming Hearings</span>
            <Calendar className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{data.upcoming_hearings}</div>
          <div className="text-[11px] text-emerald-700 font-medium">Scheduling Conflicts: {data.scheduling_conflicts}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Human Approval Rate</span>
            <CheckCircle2 className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900">{data.human_approval_rate}%</div>
          <div className="text-[11px] text-slate-500">AI Summaries Generated: {data.summaries_generated}</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Case Aging Histogram */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Case Aging Distribution</h3>
            <span className="text-xs text-slate-500 font-mono">Years Pending</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={caseAgingData}>
                <XAxis dataKey="range" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cases by Type Donut/Pie */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Cases by Legal Classification</h3>
            <span className="text-xs text-slate-500 font-mono">Category Breakdown</span>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={caseTypeData}
                  dataKey="count"
                  nameKey="type"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ type, percent }) => `${type} ${(percent * 100).toFixed(0)}%`}
                >
                  {caseTypeData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-slate-400 pt-2">
        DEMO DATA — NOT REAL COURT RECORDS
      </div>
    </div>
  );
};
