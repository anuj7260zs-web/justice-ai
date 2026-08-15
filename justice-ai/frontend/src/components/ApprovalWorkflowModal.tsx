import React, { useState } from 'react';
import { CheckCircle2, XCircle, Edit3, AlertCircle } from 'lucide-react';

interface ApprovalWorkflowModalProps {
  isOpen: boolean;
  type: 'Priority' | 'Schedule' | 'Summary';
  recommendationId: string;
  recommendationData: any;
  onClose: () => void;
  onConfirm: (decision: 'Approve' | 'Reject' | 'Modify', reason?: string, modifiedData?: any) => Promise<void>;
}

export const ApprovalWorkflowModal: React.FC<ApprovalWorkflowModalProps> = ({
  isOpen,
  type,
  recommendationData,
  onClose,
  onConfirm
}) => {
  const [decision, setDecision] = useState<'Approve' | 'Reject' | 'Modify'>('Approve');
  const [reason, setReason] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onConfirm(decision, reason);
      onClose();
    } catch (err) {
      alert('Action failed: ' + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-900 text-sm">Judicial Approval Workflow</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-sm">
          <p className="text-xs text-slate-600 leading-relaxed">
            Please review the AI recommendation for <span className="font-semibold text-slate-900">{type}</span>. All actions are immutably recorded in the court audit log.
          </p>

          {/* Action selection */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setDecision('Approve')}
              className={`p-3 rounded-lg border flex flex-col items-center gap-1 text-xs font-semibold transition ${
                decision === 'Approve'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-500/20'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>Approve</span>
            </button>

            <button
              type="button"
              onClick={() => setDecision('Modify')}
              className={`p-3 rounded-lg border flex flex-col items-center gap-1 text-xs font-semibold transition ${
                decision === 'Modify'
                  ? 'bg-amber-50 border-amber-500 text-amber-800 ring-2 ring-amber-500/20'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Edit3 className="w-5 h-5 text-amber-600" />
              <span>Modify</span>
            </button>

            <button
              type="button"
              onClick={() => setDecision('Reject')}
              className={`p-3 rounded-lg border flex flex-col items-center gap-1 text-xs font-semibold transition ${
                decision === 'Reject'
                  ? 'bg-red-50 border-red-500 text-red-800 ring-2 ring-red-500/20'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <XCircle className="w-5 h-5 text-red-600" />
              <span>Reject</span>
            </button>
          </div>

          {/* Optional Reason / Notes */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">
              Judicial Notes / Rationale {decision !== 'Approve' && <span className="text-red-500">*</span>}
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={decision === 'Approve' ? 'Optional review comments...' : 'Provide mandatory justification for override/rejection...'}
              required={decision !== 'Approve'}
              rows={3}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`px-4 py-2 rounded-lg text-xs font-bold text-white transition ${
                decision === 'Approve' 
                  ? 'bg-emerald-600 hover:bg-emerald-700' 
                  : decision === 'Modify' 
                  ? 'bg-amber-600 hover:bg-amber-700' 
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {loading ? 'Processing...' : `Confirm ${decision}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
