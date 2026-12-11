import React from 'react';

export type BadgeTone =
  | 'slate'
  | 'indigo'
  | 'amber'
  | 'sky'
  | 'emerald'
  | 'rose'
  | 'purple';

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  slate: 'bg-slate-100 text-slate-700 ring-slate-200',
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  sky: 'bg-sky-50 text-sky-700 ring-sky-200',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200',
  purple: 'bg-purple-50 text-purple-700 ring-purple-200',
};

export const Badge: React.FC<BadgeProps> = ({ tone = 'slate', children, className = '' }) => {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
};

export const getStatusTone = (status: string): BadgeTone => {
  switch (status) {
    case 'Pending':
      return 'amber';
    case 'In Progress':
      return 'sky';
    case 'Completed':
      return 'emerald';
    default:
      return 'slate';
  }
};

export const getPriorityTone = (priority: string): BadgeTone => {
  switch (priority) {
    case 'High':
      return 'rose';
    case 'Medium':
      return 'amber';
    case 'Low':
      return 'slate';
    default:
      return 'slate';
  }
};

export const getActivityTone = (action: string): BadgeTone => {
  switch (action) {
    case 'CREATED':
      return 'indigo';
    case 'ASSIGNED':
      return 'purple';
    case 'STATUS_CHANGED':
      return 'sky';
    case 'UPDATED':
      return 'amber';
    case 'DELETED':
      return 'rose';
    default:
      return 'slate';
  }
};
