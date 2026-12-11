import React from 'react';
import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export const LoadingState: React.FC<{ message?: string }> = ({
  message = 'Loading operations data...',
}) => (
  <div className="flex flex-col items-center justify-center gap-3 py-14 text-slate-500">
    <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
    <p className="text-sm font-medium">{message}</p>
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center gap-2.5 px-4 py-14 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
      <Inbox className="h-6 w-6" />
    </div>
    <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
    <p className="max-w-sm text-xs text-slate-500">{description}</p>
    {action && <div className="mt-2">{action}</div>}
  </div>
);

export const ErrorState: React.FC<{
  message: string;
  onRetry?: () => void;
}> = ({ message, onRetry }) => (
  <div className="flex flex-col items-center justify-center gap-3 px-4 py-12 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
      <AlertTriangle className="h-6 w-6" />
    </div>
    <h3 className="text-sm font-semibold text-slate-900">Unable to load data</h3>
    <p className="max-w-md text-xs text-rose-600">{message}</p>
    {onRetry && (
      <Button
        variant="secondary"
        size="sm"
        onClick={onRetry}
        icon={<RefreshCw className="h-3.5 w-3.5" />}
      >
        Retry
      </Button>
    )}
  </div>
);
