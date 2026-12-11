import React from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  ClipboardList,
  Clock,
  PlayCircle,
} from 'lucide-react';
import { DashboardSummary } from '../../types/erp';

interface SummaryCardsProps {
  summary: DashboardSummary | null;
  loading: boolean;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ summary, loading }) => {
  const cards = [
    {
      label: 'Total Orders',
      value: summary?.total ?? 0,
      icon: ClipboardList,
      tone: 'bg-indigo-50 text-indigo-600',
      border: 'border-slate-200 border-t-indigo-500 border-t-2',
    },
    {
      label: 'Pending',
      value: summary?.pending ?? 0,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-600',
      border: 'border-amber-200/80 border-t-amber-500 border-t-2',
    },
    {
      label: 'In Progress',
      value: summary?.inProgress ?? 0,
      icon: PlayCircle,
      tone: 'bg-sky-50 text-sky-600',
      border: 'border-sky-200/80 border-t-sky-500 border-t-2',
    },
    {
      label: 'Completed',
      value: summary?.completed ?? 0,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-600',
      border: 'border-emerald-200/80 border-t-emerald-500 border-t-2',
    },
    {
      label: 'Overdue',
      value: summary?.overdue ?? 0,
      icon: AlertOctagon,
      tone: 'bg-rose-50 text-rose-600',
      border: 'border-rose-200/90 border-t-rose-500 border-t-2',
    },
  ];

  return (
    <div className="space-y-3.5">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-xl border bg-white p-5 shadow-xs transition hover:shadow-md ${card.border}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.label}
                </span>
                <div className={`rounded-lg p-2 ${card.tone}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                {loading && !summary ? (
                  <span className="inline-block h-8 w-12 animate-pulse rounded bg-slate-200" />
                ) : (
                  card.value
                )}
              </div>
            </div>
          );
        })}
      </div>

      {summary && summary.total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs text-slate-600 shadow-xs">
          <span className="font-semibold text-slate-700">Priority Mix Overview</span>
          <div className="flex flex-wrap items-center gap-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1 font-medium text-rose-700">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              High: <strong>{summary.byPriority.high}</strong>
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 font-medium text-amber-800">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Medium: <strong>{summary.byPriority.medium}</strong>
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
              <span className="h-2 w-2 rounded-full bg-slate-400" />
              Low: <strong>{summary.byPriority.low}</strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
