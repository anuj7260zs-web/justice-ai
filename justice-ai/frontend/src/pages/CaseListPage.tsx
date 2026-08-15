import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Case } from '../types';
import { PriorityBadge } from '../components/PriorityBadge';
import { StatusBadge } from '../components/StatusBadge';
import { Search, Filter, ArrowUpDown, ChevronLeft, ChevronRight, FileText } from 'lucide-react';

export const CaseListPage: React.FC = () => {
  const [cases, setCases] = useState<Case[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [search, setSearch] = useState<string>('');
  const [caseType, setCaseType] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('priority_score');
  const [sortDir, setSortDir] = useState<string>('desc');
  const [loading, setLoading] = useState<boolean>(true);

  const navigate = useNavigate();

  const fetchCases = () => {
    setLoading(true);
    api.getCases({
      search,
      case_type: caseType,
      status,
      page,
      limit: 15,
      sort_by: sortBy,
      sort_dir: sortDir
    })
      .then((res) => {
        setCases(res.cases);
        setTotal(res.total);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCases();
  }, [page, caseType, status, sortBy, sortDir]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchCases();
  };

  const calculateAgeYears = (filingDate: string) => {
    const diffDays = (new Date().getTime() - new Date(filingDate).getTime()) / (1000 * 3600 * 24);
    return (diffDays / 365.25).toFixed(1);
  };

  const totalPages = Math.ceil(total / 15);

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Pending Case Directory</h2>
          <p className="text-xs text-slate-500 mt-0.5">Filter, search, and review priority scores for pending court cases</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search case #, title, petitioner..."
              className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          {/* Case Type Filter */}
          <select
            value={caseType}
            onChange={(e) => { setCaseType(e.target.value); setPage(1); }}
            className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-700 focus:outline-none"
          >
            <option value="">All Case Types</option>
            <option value="Criminal">Criminal</option>
            <option value="Commercial">Commercial</option>
            <option value="Writ">Writ</option>
            <option value="Civil">Civil</option>
            <option value="Family">Family</option>
          </select>

          {/* Status Filter */}
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-700 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Under Review">Under Review</option>
            <option value="Hearing Scheduled">Hearing Scheduled</option>
          </select>

          {/* Sort By */}
          <select
            value={`${sortBy}_${sortDir}`}
            onChange={(e) => {
              const [sb, sd] = e.target.value.split('_');
              setSortBy(sb);
              setSortDir(sd);
            }}
            className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-700 focus:outline-none"
          >
            <option value="priority_score_desc">Priority Score (Highest First)</option>
            <option value="filing_date_asc">Filing Date (Oldest First)</option>
            <option value="case_number_asc">Case Number</option>
          </select>

          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
          >
            Search
          </button>
        </form>
      </div>

      {/* Cases Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500 font-medium">Fetching cases...</div>
        ) : cases.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">No matching cases found.</div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Case #</th>
                  <th className="py-3.5 px-4">Title & Parties</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Age</th>
                  <th className="py-3.5 px-4">Priority Score</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cases.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => navigate(`/cases/${c.id}`)}
                    className="hover:bg-slate-50/80 cursor-pointer transition"
                  >
                    <td className="py-3 px-4 font-mono font-bold text-indigo-950">{c.case_number}</td>
                    <td className="py-3 px-4 max-w-xs">
                      <div className="font-semibold text-slate-900 truncate">{c.title}</div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {c.parties.map(p => `${p.party_type}: ${p.name}`).join(' | ')}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-700">{c.case_type}</td>
                    <td className="py-3 px-4 font-mono text-slate-700">{calculateAgeYears(c.filing_date)} yrs</td>
                    <td className="py-3 px-4">
                      <PriorityBadge score={c.priority_score} />
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/cases/${c.id}`); }}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded text-[11px] font-semibold transition"
                      >
                        Workspace
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="p-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-600">
          <div>
            Showing <strong>{cases.length}</strong> of <strong>{total}</strong> cases
          </div>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="p-1.5 rounded border border-slate-300 disabled:opacity-40 hover:bg-white transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono">Page {page} of {totalPages || 1}</span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="p-1.5 rounded border border-slate-300 disabled:opacity-40 hover:bg-white transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
