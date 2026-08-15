import React, { useState } from 'react';
import { api } from '../services/api';
import { Settings, Save, Sliders, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const AdminPage: React.FC = () => {
  const [ageWeight, setAgeWeight] = useState<number>(0.30);
  const [urgencyWeight, setUrgencyWeight] = useState<number>(0.30);
  const [severityWeight, setSeverityWeight] = useState<number>(0.25);
  const [customWeight, setCustomWeight] = useState<number>(0.15);
  const [msg, setMsg] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const totalSum = Number((ageWeight + urgencyWeight + severityWeight + customWeight).toFixed(2));
  const isValid = Math.abs(totalSum - 1.0) < 0.001;

  const handleSaveWeights = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    setLoading(true);
    setMsg('');
    try {
      await api.updatePriorityWeights({
        age_weight: ageWeight,
        urgency_weight: urgencyWeight,
        severity_weight: severityWeight,
        custom_weight: customWeight
      });
      setMsg('Priority calculation weights updated successfully.');
    } catch (err) {
      alert('Error updating weights: ' + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Priority Engine Configuration</h2>
        <p className="text-xs text-slate-500 mt-0.5">Court Administrators can adjust deterministic weight parameters. Sum must equal 100% (1.0).</p>
      </div>

      {msg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      <form onSubmit={handleSaveWeights} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5 text-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <Sliders className="w-4 h-4 text-indigo-600" />
            <span>Deterministic Scoring Weight Factors</span>
          </div>
          <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded ${
            isValid ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            Total Weight: {(totalSum * 100).toFixed(0)}%
          </span>
        </div>

        {/* Sliders */}
        <div className="space-y-4">
          <div className="space-y-1">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Case Age Weight (Pendente Lite Duration)</span>
              <span className="font-mono text-indigo-700">{(ageWeight * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.80"
              step="0.05"
              value={ageWeight}
              onChange={(e) => setAgeWeight(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Urgency & Statutory Deadline Weight</span>
              <span className="font-mono text-amber-700">{(urgencyWeight * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.80"
              step="0.05"
              value={urgencyWeight}
              onChange={(e) => setUrgencyWeight(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-600"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Case Type Severity Weight</span>
              <span className="font-mono text-emerald-700">{(severityWeight * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.80"
              step="0.05"
              value={severityWeight}
              onChange={(e) => setSeverityWeight(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between font-semibold text-slate-700">
              <span>Custom Court Factors Weight</span>
              <span className="font-mono text-purple-700">{(customWeight * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.80"
              step="0.05"
              value={customWeight}
              onChange={(e) => setCustomWeight(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
            />
          </div>
        </div>

        {!isValid && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Weights must sum exactly to 100%. Current sum: {(totalSum * 100).toFixed(0)}%</span>
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={!isValid || loading}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-lg text-xs font-bold shadow-sm transition flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Saving...' : 'Save Scoring Configuration'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
