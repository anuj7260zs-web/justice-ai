import React from 'react';
import { SummaryCitation } from '../types';
import { FileText, X, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';

interface CitationModalProps {
  citation: SummaryCitation | null;
  onClose: () => void;
}

export const CitationModal: React.FC<CitationModalProps> = ({ citation, onClose }) => {
  if (!citation) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="font-semibold text-sm">Source Document Grounding</h3>
              <p className="text-xs text-slate-400">Verifiable Legal Citation Reference</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 text-sm">
          {/* Claim Box */}
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">AI Claim Statement</span>
            <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg text-indigo-950 font-medium">
              "{citation.claim_text}"
            </div>
          </div>

          {/* Source Location */}
          <div className="flex items-center justify-between text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-200">
            <span className="text-slate-600 font-medium">Source Document Location:</span>
            <span className="font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-300">
              Page {citation.page_number}, Paragraph {citation.paragraph_reference}
            </span>
          </div>

          {/* Highlighted Source Text */}
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Extracted Source Text (Verbatim Document Passage)
            </span>
            <div className="p-3.5 bg-yellow-50/80 border border-yellow-200 rounded-lg text-slate-900 font-mono text-xs leading-relaxed">
              <mark className="bg-yellow-200 px-1 py-0.5 rounded text-yellow-950 font-semibold">
                "{citation.source_text}"
              </mark>
            </div>
          </div>

          {/* Verification Status */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {citation.confidence >= 0.85 ? (
                <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Grounding Verified ({Math.round(citation.confidence * 100)}%)</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-xs text-amber-800 font-semibold bg-amber-50 px-2.5 py-1 rounded border border-amber-200">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Low Confidence Verification</span>
                </div>
              )}
            </div>

            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-medium transition"
            >
              Close Viewer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
