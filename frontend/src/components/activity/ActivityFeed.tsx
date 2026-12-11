import React from 'react';
import {
  FileEdit,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  UserCheck,
  Workflow,
} from 'lucide-react';
import { ActivityAction, ActivityLogEntry, PaginationMeta } from '../../types/erp';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  getActivityTone,
  Input,
  LoadingState,
  Pagination,
} from '../common';

interface ActivityFeedProps {
  entries: ActivityLogEntry[];
  pagination: PaginationMeta;
  search: string;
  loading: boolean;
  error: string | null;
  onSearchChange: (value: string) => void;
  onPageChange: (nextPage: number) => void;
  onRetry: () => void;
}

const formatTimestamp = (iso: string) => {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatActionLabel = (action: string) => action.replace('_', ' ');

const ACTION_ICON: Record<ActivityAction, { icon: React.ElementType; bg: string }> = {
  CREATED: { icon: PlusCircle, bg: 'bg-indigo-100 text-indigo-700' },
  ASSIGNED: { icon: UserCheck, bg: 'bg-purple-100 text-purple-700' },
  STATUS_CHANGED: { icon: Workflow, bg: 'bg-sky-100 text-sky-700' },
  UPDATED: { icon: FileEdit, bg: 'bg-amber-100 text-amber-700' },
  DELETED: { icon: Trash2, bg: 'bg-rose-100 text-rose-700' },
};

export const ActivityFeed: React.FC<ActivityFeedProps> = ({
  entries,
  pagination,
  search,
  loading,
  error,
  onSearchChange,
  onPageChange,
  onRetry,
}) => {
  return (
    <Card
      title="Activity Audit Log"
      subtitle="Default page shows latest 10 events; paginate or search to inspect complete preserved history"
      noPadding
      action={
        <Button
          variant="secondary"
          size="md"
          onClick={onRetry}
          icon={<RefreshCw className="h-4 w-4" />}
        >
          Refresh Audit
        </Button>
      }
    >
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 bg-slate-50/70 px-6 py-4">
        <div className="min-w-[260px] flex-1">
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search audit by order #, title, actor, or action details..."
            leftIcon={<Search className="h-4 w-4" />}
            aria-label="Search activity audit"
          />
        </div>
        <Button
          variant="secondary"
          size="md"
          disabled={!search}
          onClick={() => onSearchChange('')}
          icon={<RotateCcw className="h-3.5 w-3.5" />}
        >
          Reset
        </Button>
      </div>

      {loading && entries.length === 0 ? (
        <LoadingState message="Loading audit history..." />
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : entries.length === 0 ? (
        <EmptyState
          title="No activity entries found"
          description={
            search
              ? 'No audit logs match your search query.'
              : 'Work order creations, assignments, status changes, and deletions will appear here.'
          }
          action={
            search ? (
              <Button variant="secondary" size="sm" onClick={() => onSearchChange('')}>
                Clear Search
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="p-6">
            <ol className="relative ml-4 space-y-4 border-l-2 border-slate-200 pl-6">
              {entries.map((entry) => {
                const meta = ACTION_ICON[entry.action] ?? ACTION_ICON.UPDATED;
                const Icon = meta.icon;

                return (
                  <li key={entry.id} className="relative">
                    <span
                      className={`absolute -left-[35px] flex h-7 w-7 items-center justify-center rounded-full ring-4 ring-white ${meta.bg}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 transition hover:bg-white hover:shadow-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <Badge tone={getActivityTone(entry.action)}>
                            {formatActionLabel(entry.action)}
                          </Badge>
                          <span className="font-mono text-xs font-bold text-indigo-700">
                            {entry.orderNumber}
                          </span>
                          <span className="text-xs font-semibold text-slate-800">
                            {entry.orderTitle}
                          </span>
                          {entry.workOrderId === null && (
                            <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 ring-1 ring-rose-200">
                              Deleted Order (Preserved)
                            </span>
                          )}
                        </div>
                        <time className="text-xs font-medium text-slate-500">
                          {formatTimestamp(entry.createdAt)}
                        </time>
                      </div>

                      <p className="mt-2 text-sm text-slate-700">{entry.details}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Actor:{' '}
                        <span className="font-semibold text-slate-800">{entry.actorName}</span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <Pagination
            pagination={pagination}
            onPageChange={onPageChange}
            itemLabel="activity entries"
          />
        </>
      )}
    </Card>
  );
};
