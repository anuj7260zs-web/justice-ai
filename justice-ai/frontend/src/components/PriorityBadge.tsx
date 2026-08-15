import React from 'react';

interface PriorityBadgeProps {
  score: number;
  showText?: boolean;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ score, showText = true }) => {
  let color = 'bg-slate-100 text-slate-800 border-slate-300';
  let label = 'Low';

  if (score >= 80) {
    color = 'bg-red-50 text-red-700 border-red-200 font-semibold';
    label = 'CRITICAL';
  } else if (score >= 70) {
    color = 'bg-amber-50 text-amber-800 border-amber-200 font-semibold';
    label = 'HIGH';
  } else if (score >= 50) {
    color = 'bg-blue-50 text-blue-800 border-blue-200';
    label = 'MEDIUM';
  }

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs ${color}`}>
      <span className="font-mono font-bold text-xs">{score.toFixed(1)}</span>
      {showText && <span className="uppercase text-[10px] tracking-wider">({label})</span>}
    </div>
  );
};
