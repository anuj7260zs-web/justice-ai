import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { BarChart3, ShieldAlert, CheckCircle2, RefreshCw, Award } from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const [fairnessData, setFairnessData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    api.getFairnessAudit()
      .then((res) => setFairnessData(res))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !fairnessData) {
    return <div className="p-8 text-center text-xs text-slate-500 font-medium">Loading AI Fairness Audit Metrics...</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">AI Fairness & Scoring Audit Console</h2>
        <p className="text-xs text-slate-500 mt-0.5">Audit human override rates, priority distribution by case category, and algorithmic bias protection</p>
      </div>

      <div className="bg-indigo-900 text-white p-5 rounded-xl shadow-md space-y-2">
        <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs uppercase tracking-wider">
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          <span>Judicial Fairness & Bias Safeguards</span>
        </div>
        <p className="text-xs text-slate-200 leading-relaxed">
          The system strictly enforces deterministic backend prioritization rules. Protected personal attributes (gender, caste, religion, socio-economic status) are omitted from scoring models.
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-slate-500">Recommendation Acceptance Rate</span>
          <div className="text-2xl font-extrabold text-emerald-600">{fairnessData.recommendation_acceptance_rate}%</div>
          <p className="text-[11px] text-slate-400">Approved by Judges / Clerks</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-slate-500">Human Override Rate</span>
          <div className="text-2xl font-extrabold text-amber-600">{fairnessData.human_override_rate}%</div>
          <p className="text-[11px] text-slate-400">Modified or Overridden by Human Review</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-slate-500">Avg. Processing Latency</span>
          <div className="text-2xl font-extrabold text-slate-900">{fairnessData.avg_processing_time_sec}s</div>
          <p className="text-[11px] text-slate-400">Per Document RAG Pipeline</p>
        </div>
      </div>

      {/* Distribution by Category */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3 text-xs">
          <h3 className="font-bold text-slate-900 text-sm">Average Priority Score by Case Type</h3>
          <div className="space-y-2">
            {Object.entries(fairnessData.avg_priority_by_case_type || {}).map(([type, score]: any) => (
              <div key={type} className="flex items-center justify-between p-2.5 bg-slate-50 rounded border border-slate-200">
                <span className="font-medium text-slate-800">{type}</span>
                <span className="font-mono font-bold text-slate-900">{score.toFixed(1)} / 100</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3 text-xs">
          <h3 className="font-bold text-slate-900 text-sm">Priority Tier Distribution</h3>
          <div className="space-y-2">
            {Object.entries(fairnessData.priority_distribution || {}).map(([tier, count]: any) => (
              <div key={tier} className="flex items-center justify-between p-2.5 bg-slate-50 rounded border border-slate-200">
                <span className="font-medium text-slate-800">{tier}</span>
                <span className="font-mono font-bold text-indigo-700">{count} Cases</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
