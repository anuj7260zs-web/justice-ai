import React from 'react';

interface StatusBadgeProps {
  status: string;
  type?: 'case' | 'priority' | 'document' | 'recommendation';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  let color = 'bg-gray-100 text-gray-700 border-gray-200';

  switch (status.toLowerCase()) {
    case 'approved':
    case 'completed':
    case 'hearing scheduled':
      color = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      break;
    case 'pending':
    case 'pending review':
    case 'uploaded':
    case 'processing':
      color = 'bg-amber-50 text-amber-800 border-amber-200';
      break;
    case 'overridden':
    case 'rejected':
    case 'failed':
      color = 'bg-red-50 text-red-700 border-red-200';
      break;
    case 'under review':
      color = 'bg-indigo-50 text-indigo-700 border-indigo-200';
      break;
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-medium ${color}`}>
      {status}
    </span>
  );
};
