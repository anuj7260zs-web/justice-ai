import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Case, ScheduleRecommendationResponse } from '../types';
import { AIWarningBanner } from '../components/AIWarningBanner';
import { Calendar, Clock, CheckCircle2, AlertTriangle, Scale, Search, ShieldCheck } from 'lucide-react';

export const SchedulingPage: React.FC = () => {
  const [cases, setCases] = useState<Case[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [recommendation, setRecommendation] = useState<ScheduleRecommendationResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  useEffect(() => {
    api.getCases({ limit: 50, sort_by: 'priority_score', sort_dir: 'desc' })
      .then((res) => {
        setCases(res.cases);
        if (res.cases.length > 0) {
          setSelectedCaseId(res.cases[0].id);
        }
      });
  }, []);

  const handleRecommend = async () => {
    if (!selectedCaseId) return;
    setLoading(true);
    setSuccessMsg('');
    try {
      const res = await api.recommendSchedule(selectedCaseId);
      setRecommendation(res);
    } catch (err) {
      alert('Scheduling engine error: ' + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const selectedCase = cases.find(c => c.id === selectedCaseId);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Title */}
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Smart Hearing Constraint Scheduler</h2>
        <p className="text-xs text-slate-500 mt-0.5">Constraint-based algorithmic slot recommendations based on judge availability and priority scores</p>
      </div>

      {/* Case Selector */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <label className="font-semibold text-xs text-slate-800 block">Select Case to Schedule</label>
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={selectedCaseId}
            onChange={(e) => setSelectedCaseId(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.case_number} — {c.title} (Priority: {c.priority_score.toFixed(1)})
              </option>
            ))}
          </select>
          <button
            onClick={handleRecommend}
            disabled={loading}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm transition flex items-center gap-2"
          >
            <Calendar className="w-4 h-4" />
            <span>{loading ? 'Evaluating Constraints...' : 'Generate Recommended Slots'}</span>
          </button>
        </div>
      </div>

      {/* Recommendation Results */}
      {recommendation && (
        <div className="space-y-5">
          <AIWarningBanner confidence={0.94} sourcesCount={0} />

          {/* Main Recommended Slot */}
          <div className="bg-gradient-to-r from-emerald-50 to-white p-6 rounded-xl border border-emerald-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Primary Recommended Hearing Slot</span>
              </div>
              <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-1 rounded-full border border-emerald-300">
                Algorithm Choice
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-3 bg-white rounded-lg border border-emerald-100 shadow-2xs">
                <span className="text-slate-500 block text-[11px]">Recommended Date</span>
                <span className="font-bold text-sm text-slate-900">
                  {new Date(recommendation.recommended_slot.scheduled_date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                </span>
              </div>

              <div className="p-3 bg-white rounded-lg border border-emerald-100 shadow-2xs">
                <span className="text-slate-500 block text-[11px]">Time Slot</span>
                <span className="font-bold text-sm text-slate-900 font-mono">
                  {recommendation.recommended_slot.start_time} – {recommendation.recommended_slot.end_time}
                </span>
              </div>

              <div className="p-3 bg-white rounded-lg border border-emerald-100 shadow-2xs">
                <span className="text-slate-500 block text-[11px]">Judge & Courtroom</span>
                <span className="font-bold text-slate-900 block">
                  {recommendation.recommended_slot.judge_name}
                </span>
                <span className="text-emerald-700 font-medium">{recommendation.recommended_slot.courtroom_name}</span>
              </div>
            </div>

            {/* Constraint Satisfactions */}
            <div className="bg-white p-4 rounded-lg border border-emerald-100 space-y-2 text-xs">
              <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">Satisfied Scheduling Rules</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-emerald-800">
                {recommendation.recommended_slot.reason.map((r, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 font-medium">
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Alternatives */}
          {recommendation.alternatives.length > 0 && (
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 text-sm">Alternative Scheduling Options</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {recommendation.alternatives.map((alt, idx) => (
                  <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                    <div className="font-bold text-slate-900">
                      {new Date(alt.scheduled_date).toLocaleDateString()} at {alt.start_time}
                    </div>
                    <div className="text-slate-600">{alt.courtroom_name}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
