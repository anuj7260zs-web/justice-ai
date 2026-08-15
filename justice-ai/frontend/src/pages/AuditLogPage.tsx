import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { AuditLog } from '../types';
import { ShieldCheck, Clock, User, Filter } from 'lucide-react';

export const AuditLogPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    api.getAuditLogs({ limit: 100 })
      .then((res) => {
        setLogs(res.logs);
        setTotal(res.total);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Court Security & System Audit Trail</h2>
        <p className="text-xs text-slate-500 mt-0.5">Immutable record of all judicial actions, user logins, priority approvals, and schedule finalizations</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden text-xs">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Loading immutable audit logs...</div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-slate-500">No audit records found.</div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-4">User ID</th>
                  <th className="py-3 px-4">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 text-slate-600">{new Date(log.created_at).toLocaleString()}</td>
                    <td className="py-3 px-4 font-bold text-indigo-900">{log.action}</td>
                    <td className="py-3 px-4 text-slate-700">{log.entity_type || 'System'} ({log.entity_id || 'N/A'})</td>
                    <td className="py-3 px-4 text-slate-600 truncate max-w-[120px]">{log.user_id || 'Anonymous'}</td>
                    <td className="py-3 px-4 text-slate-500">{log.ip_address || '127.0.0.1'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
