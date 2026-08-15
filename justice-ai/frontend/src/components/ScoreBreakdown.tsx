import React from 'react';
import { PriorityScore } from '../types';
import { HelpCircle, Calculator, Info } from 'lucide-react';

interface ScoreBreakdownProps {
  score: PriorityScore;
}

export const ScoreBreakdown: React.FC<ScoreBreakdownProps> = ({ score }) => {
  const items = [
    { label: 'Case Age (30%)', value: score.case_age_score, max: 30, color: 'bg-indigo-600' },
    { label: 'Urgency & Deadlines (30%)', value: score.urgency_score, max: 30, color: 'bg-amber-600' },
    { label: 'Case Severity (25%)', value: score.case_type_score, max: 25, color: 'bg-emerald-600' },
    { label: 'Custom Court Factors (15%)', value: score.custom_factor_score, max: 15, color: 'bg-purple-600' },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-indigo-600" />
          <h3 className="font-semibold text-slate-900">Explainable Priority Score Calculation</h3>
        </div>
        <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded font-mono">
          Total: {score.total_score.toFixed(1)} / 100
        </span>
      </div>

      {/* Visual score bars */}
      <div className="space-y-3.5">
        {items.map((item, idx) => {
          const pct = Math.min(100, Math.max(0, (item.value / item.max) * 100));
          return (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>{item.label}</span>
                <span className="font-mono font-bold text-slate-900">{item.value.toFixed(1)} pts</span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
                <div 
                  className={`h-full ${item.color} transition-all duration-500 rounded-full`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Why this score panel */}
      <div className="bg-slate-50 rounded-lg p-4 border border-slate-200/80 space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wide">
          <Info className="w-4 h-4 text-indigo-600" />
          <span>Why this score? (Deterministic Breakdown)</span>
        </div>
        <pre className="text-xs font-mono text-slate-700 whitespace-pre-wrap leading-relaxed bg-white p-3 rounded border border-slate-200">
          {score.explanation}
        </pre>
      </div>

      <div className="text-[11px] text-slate-500 flex items-center gap-1.5 pt-1">
        <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
        <span>Calculated via court-configured weights version: <code className="font-mono text-slate-600">{score.weights_version}</code></span>
      </div>
    </div>
  );
};
