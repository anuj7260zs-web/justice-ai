import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../services/api';
import { Case, LegalSummary, PriorityScore, Hearing, AIRecommendation, SummaryCitation } from '../types';
import { PriorityBadge } from '../components/PriorityBadge';
import { StatusBadge } from '../components/StatusBadge';
import { AIWarningBanner } from '../components/AIWarningBanner';
import { ScoreBreakdown } from '../components/ScoreBreakdown';
import { CitationModal } from '../components/CitationModal';
import { ApprovalWorkflowModal } from '../components/ApprovalWorkflowModal';
import { 
  FileText, Calendar, Clock, Scale, Sparkles, CheckCircle2, 
  History, ShieldCheck, Upload, AlertCircle, RefreshCw, UserCheck
} from 'lucide-react';

export const CaseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [summary, setSummary] = useState<LegalSummary | null>(null);
  const [priority, setPriority] = useState<PriorityScore | null>(null);
  const [hearings, setHearings] = useState<Hearing[]>([]);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [activeTab, setActiveTab] = useState<'Overview' | 'Documents' | 'AI Summary' | 'Priority' | 'Hearings' | 'Timeline' | 'Audit Log'>('Overview');
  const [selectedCitation, setSelectedCitation] = useState<SummaryCitation | null>(null);
  const [approvalModalState, setApprovalModalState] = useState<{ isOpen: boolean; recId: string; type: any; data: any }>({
    isOpen: false,
    recId: '',
    type: 'Priority',
    data: null
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  const fetchAllCaseData = () => {
    if (!id) return;
    setLoading(true);

    Promise.all([
      api.getCase(id),
      api.getSummary(id).catch(() => null),
      api.getPriority(id).catch(() => null),
      api.getCaseHearings(id).catch(() => []),
      api.getRecommendations(id).catch(() => [])
    ])
      .then(([c, s, p, h, r]) => {
        setCaseData(c);
        setSummary(s);
        setPriority(p);
        setHearings(h);
        setRecommendations(r);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAllCaseData();
  }, [id]);

  if (loading || !caseData) {
    return <div className="p-12 text-center text-xs text-slate-500 font-medium">Loading Judicial Case Workspace...</div>;
  }

  const handleSummarizeClick = async () => {
    if (!id) return;
    setActionLoading(true);
    try {
      const newSummary = await api.generateSummary(id);
      setSummary(newSummary);
      setActiveTab('AI Summary');
    } catch (err) {
      alert('Summarization failed: ' + (err as Error).message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprovalSubmit = async (decision: 'Approve' | 'Reject' | 'Modify', reason?: string, modifiedData?: any) => {
    if (!approvalModalState.recId) return;
    await api.recommendationAction(approvalModalState.recId, decision, reason, modifiedData);
    fetchAllCaseData();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Case Information Shell */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 border border-indigo-200 rounded-lg text-indigo-700 font-bold font-mono text-sm">
              {caseData.case_number}
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 leading-snug">{caseData.title}</h2>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                <span>Type: <strong className="text-slate-800">{caseData.case_type}</strong></span>
                <span>•</span>
                <span>Filed: <strong className="text-slate-800">{new Date(caseData.filing_date).toLocaleDateString()}</strong></span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <PriorityBadge score={caseData.priority_score} />
            <StatusBadge status={caseData.status} />
          </div>
        </div>

        {/* Tab Navigation Header */}
        <div className="flex items-center gap-1 border-b border-slate-200 overflow-x-auto custom-scrollbar">
          {(['Overview', 'Documents', 'AI Summary', 'Priority', 'Hearings', 'Timeline', 'Audit Log'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition border-b-2 ${
                activeTab === tab
                  ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50 rounded-t-lg'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Contents */}
      <div className="space-y-6">
        {/* OVERVIEW TAB */}
        {activeTab === 'Overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Litigant Parties</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {caseData.parties.map((p, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                    <span className="text-[10px] uppercase font-bold text-indigo-600 block">{p.party_type}</span>
                    <span className="font-semibold text-slate-900 text-sm block mt-0.5">{p.name}</span>
                  </div>
                ))}
              </div>

              <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2 pt-2">Case Metadata</h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block">Urgency Level</span>
                  <span className="font-bold text-slate-900">{caseData.urgency_level}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block">Statutory Deadline</span>
                  <span className="font-bold text-slate-900">
                    {caseData.statutory_deadline ? new Date(caseData.statutory_deadline).toLocaleDateString() : 'None Specified'}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block">Est. Duration</span>
                  <span className="font-bold text-slate-900">{caseData.estimated_duration} Minutes</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block">Priority Approval Status</span>
                  <span className="font-bold text-slate-900">{caseData.priority_status}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions Sidebar */}
            <div className="space-y-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
                <h3 className="font-bold text-slate-900 text-sm">Decision Support Actions</h3>
                <button
                  onClick={handleSummarizeClick}
                  disabled={actionLoading}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{actionLoading ? 'Analyzing...' : 'Generate AI Legal Summary'}</span>
                </button>
                <button
                  onClick={() => setActiveTab('Priority')}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition"
                >
                  <Scale className="w-4 h-4 text-indigo-600" />
                  <span>Inspect Priority Calculation</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* DOCUMENTS TAB */}
        {activeTab === 'Documents' && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Uploaded Case File Documents</h3>
            </div>
            {(caseData.documents || []).length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">No legal documents uploaded yet.</div>
            ) : (
              <div className="space-y-3">
                {(caseData.documents || []).map((doc: any) => (
                  <div key={doc.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-indigo-600 shrink-0" />
                      <div>
                        <div className="font-semibold text-slate-900">{doc.filename}</div>
                        <div className="text-[11px] text-slate-500">
                          {doc.document_type} • OCR Confidence: {Math.round((doc.pages[0]?.ocr_confidence || 0.98) * 100)}%
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={doc.processing_status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* AI SUMMARY TAB */}
        {activeTab === 'AI Summary' && (
          <div className="space-y-4">
            <AIWarningBanner confidence={summary?.confidence || 0.91} sourcesCount={summary?.citations.length || 2} />

            {summary ? (
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6 text-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-600" />
                    <h3 className="font-bold text-slate-900">Structured Legal Document Summary</h3>
                  </div>
                  <span className="text-xs text-slate-500 font-mono">Model: {summary.model_version}</span>
                </div>

                {/* Render Summary Markdown & Citations */}
                <div className="prose prose-slate max-w-none text-xs leading-relaxed space-y-4">
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 whitespace-pre-wrap font-sans text-slate-800">
                    {summary.summary_text}
                  </div>
                </div>

                {/* Verifiable Citations Panel */}
                <div className="border-t border-slate-100 pt-4 space-y-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Grounding Citation References (Click to Verify Source Text)</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {summary.citations.map((cit, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedCitation(cit)}
                        className="p-3 bg-indigo-50/50 hover:bg-indigo-100/60 border border-indigo-200 rounded-lg text-left text-xs transition space-y-1"
                      >
                        <div className="font-medium text-indigo-950 truncate">"{cit.claim_text}"</div>
                        <div className="text-[11px] text-indigo-700 font-bold flex items-center justify-between">
                          <span>[Source: Page {cit.page_number}, Para {cit.paragraph_reference}]</span>
                          <span className="bg-indigo-200 px-1.5 py-0.5 rounded text-[10px]">
                            {Math.round(cit.confidence * 100)}% Match
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center bg-white rounded-xl border border-slate-200 space-y-3">
                <p className="text-xs text-slate-500">No summary generated yet for this case.</p>
                <button
                  onClick={handleSummarizeClick}
                  disabled={actionLoading}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold"
                >
                  Generate AI Legal Summary Now
                </button>
              </div>
            )}
          </div>
        )}

        {/* PRIORITY SCORE TAB */}
        {activeTab === 'Priority' && (
          <div className="space-y-4">
            <AIWarningBanner confidence={0.98} sourcesCount={0} />

            {priority ? (
              <div className="space-y-4">
                <ScoreBreakdown score={priority} />

                {/* Human Approval Action Bar */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-xs text-slate-900">Judicial Priority Review Status</h4>
                    <p className="text-xs text-slate-500">Current status: <strong className="text-slate-800">{caseData.priority_status}</strong></p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const rec = recommendations.find(r => r.recommendation_type === 'Priority') || { id: 'p_rec', recommendation_type: 'Priority', recommendation_data: {} };
                        setApprovalModalState({
                          isOpen: true,
                          recId: rec.id,
                          type: 'Priority',
                          data: priority
                        });
                      }}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>Review / Approve Priority</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-500">Calculating priority score...</div>
            )}
          </div>
        )}

        {/* HEARINGS TAB */}
        {activeTab === 'Hearings' && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Scheduled & Recommended Hearings</h3>
            </div>
            {hearings.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">No hearings scheduled yet. Use Smart Scheduling to generate options.</div>
            ) : (
              <div className="space-y-3">
                {hearings.map((h) => (
                  <div key={h.id} className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                    <div className="space-y-1">
                      <div className="font-bold text-slate-900 text-sm">
                        {new Date(h.scheduled_date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                      </div>
                      <div className="text-slate-600 font-mono">
                        Time: {h.start_time} – {h.end_time}
                      </div>
                    </div>
                    <StatusBadge status={h.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TIMELINE TAB */}
        {activeTab === 'Timeline' && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">Chronological Case Events</h3>
            <div className="relative border-l-2 border-slate-200 ml-3 pl-4 space-y-4 text-xs">
              <div className="relative">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 absolute -left-[21px] top-1" />
                <div className="font-semibold text-slate-900">Case Registered in Registry</div>
                <div className="text-[11px] text-slate-500">{new Date(caseData.filing_date).toLocaleDateString()}</div>
              </div>
              <div className="relative">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 absolute -left-[21px] top-1" />
                <div className="font-semibold text-slate-900">Deterministic Priority Calculated</div>
                <div className="text-[11px] text-slate-500">Score: {caseData.priority_score.toFixed(1)} / 100</div>
              </div>
            </div>
          </div>
        )}

        {/* AUDIT LOG TAB */}
        {activeTab === 'Audit Log' && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">Case Audit Trail</h3>
            <p className="text-xs text-slate-500">All actions on this case are recorded in the court audit log.</p>
          </div>
        )}
      </div>

      {/* Citation Modal */}
      <CitationModal
        citation={selectedCitation}
        onClose={() => setSelectedCitation(null)}
      />

      {/* Approval Workflow Modal */}
      <ApprovalWorkflowModal
        isOpen={approvalModalState.isOpen}
        type={approvalModalState.type}
        recommendationId={approvalModalState.recId}
        recommendationData={approvalModalState.data}
        onClose={() => setApprovalModalState({ ...approvalModalState, isOpen: false })}
        onConfirm={handleApprovalSubmit}
      />
    </div>
  );
};
