import React from 'react';
import { History } from 'lucide-react';
import { ActivityLogEntry } from '../../types/erp';
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  getActivityTone,
  LoadingState,
} from '../common';

interface ActivityFeedProps {
  entries: ActivityLogEntry[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

const formatTimestamp = (iso: string) => {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatActionLabel = (action: string) => action.replace('_', ' ');

export const ActivityFeed: React.FC<ActivityFeedProps> = ({
  entries,
  loading,
  error,
  onRetry,
}) => {
  return (
    <Card
      title="Recent Activity Audit"
      subtitle="Latest 10 system events (retained even if an order is deleted)"
      action={<History className="h-4 w-4 text-slate-400" />}
      noPadding
    >
      {loading && entries.length === 0 ? (
        <LoadingState message="Loading audit history..." />
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : entries.length === 0 ? (
        <EmptyState
          title="No activity recorded yet"
          description="Work order creations, assignments, status changes, and deletions will appear here."
        />
      ) : (
        <ul className="divide-y divide-slate-100">
          {entries.map((entry) => (
            <li key={entry.id} className="px-5 py-3.5 transition hover:bg-slate-50/70">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge tone={getActivityTone(entry.action)}>
                    {formatActionLabel(entry.action)}
                  </Badge>
                  <span className="font-mono text-xs font-semibold text-slate-800">
                    {entry.orderNumber}
                  </span>
                  {entry.workOrderId === null && (
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                      Archived Order
                    </span>
                  )}
                </div>
                <time className="text-[11px] text-slate-400">
                  {formatTimestamp(entry.createdAt)}
                </time>
              </div>
              <p className="mt-1.5 text-xs text-slate-700">{entry.details}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Actor: <span className="font-medium text-slate-700">{entry.actorName}</span> •{' '}
                {entry.orderTitle}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
};
