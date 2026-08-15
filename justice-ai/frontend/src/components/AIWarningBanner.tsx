import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';

interface AIWarningBannerProps {
  confidence?: number;
  sourcesCount?: number;
  compact?: boolean;
}

export const AIWarningBanner: React.FC<AIWarningBannerProps> = ({
  confidence = 0.91,
  sourcesCount = 2,
  compact = false
}) => {
  const confidencePercent = Math.round(confidence * 100);
  const isLowConfidence = confidence < 0.70;

  if (compact) {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 border border-amber-200 rounded-full text-xs text-amber-900 font-medium">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        <span>AI Recommendation — Human Review Required</span>
        <span className="bg-amber-200/60 px-1.5 py-0.5 rounded text-[10px] text-amber-950">
          Confidence: {confidencePercent}%
        </span>
      </div>
    );
  }

  return (
    <div className={`p-3.5 rounded-lg border text-sm transition-all ${
      isLowConfidence 
        ? 'bg-red-50 border-red-200 text-red-900' 
        : 'bg-gradient-to-r from-amber-50 via-amber-50/50 to-orange-50/30 border-amber-200 text-amber-900 shadow-sm'
    }`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className={`p-1.5 rounded-md ${isLowConfidence ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
            <AlertTriangle className="w-4 h-4 shrink-0" />
          </div>
          <div>
            <div className="font-semibold flex items-center gap-2">
              <span>AI Recommendation — Human Review Required</span>
              {isLowConfidence && (
                <span className="bg-red-200 text-red-800 text-[11px] px-2 py-0.5 rounded font-bold">
                  ⚠ Low Confidence
                </span>
              )}
            </div>
            <p className="text-xs text-amber-800/90 mt-0.5">
              {isLowConfidence 
                ? 'Please verify this information against the original court documents before proceeding.'
                : 'This AI generated output is decision-support material. Judges & authorized clerks retain final approval authority.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center shrink-0 text-xs">
          <div className="flex items-center gap-1 bg-white/80 border border-amber-200 px-2.5 py-1 rounded-md font-medium text-amber-900">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Confidence: {confidencePercent}%</span>
          </div>
          {sourcesCount > 0 && (
            <div className="bg-white/80 border border-amber-200 px-2.5 py-1 rounded-md font-medium text-amber-800">
              Sources: {sourcesCount}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
