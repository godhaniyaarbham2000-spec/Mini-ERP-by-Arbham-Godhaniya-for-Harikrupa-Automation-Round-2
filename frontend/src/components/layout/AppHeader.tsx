import React from 'react';
import { Factory, History, LogOut, Radio } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { Badge, Button } from '../common';

interface AppHeaderProps {
  activityCount?: number;
  onOpenActivity?: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  activityCount = 0,
  onOpenActivity,
}) => {
  const { user, logout } = useAuth();
  const { isConnected } = useSocket();

  if (!user) return null;

  const isAdmin = user.role === 'ADMIN';

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="flex w-full flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
            <Factory className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                ApexMfg Mini ERP
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                  isConnected
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                    : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                }`}
              >
                <Radio className={`h-3 w-3 ${isConnected ? 'animate-pulse' : ''}`} />
                {isConnected ? 'Live Sync' : 'Connecting...'}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Work Orders &amp; Live Operations Dashboard
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          {isAdmin && onOpenActivity && (
            <Button
              variant="secondary"
              size="md"
              onClick={onOpenActivity}
              className="border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100/80"
              icon={<History className="h-4 w-4" />}
            >
              <span>Activity Audit</span>
              <span className="ml-0.5 rounded-full bg-indigo-600 px-2 py-0.5 text-[11px] font-bold text-white">
                {activityCount}
              </span>
            </Button>
          )}

          <div className="hidden h-7 w-px bg-slate-200 sm:block" />

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="flex items-center justify-end gap-2">
                <span className="text-sm font-semibold text-slate-800">{user.name}</span>
                <Badge tone={isAdmin ? 'indigo' : 'emerald'}>{user.role}</Badge>
              </div>
              <p className="text-xs text-slate-500">@{user.username}</p>
            </div>
            <Button
              variant="secondary"
              size="md"
              onClick={logout}
              icon={<LogOut className="h-4 w-4" />}
            >
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};
