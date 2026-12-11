import React from 'react';
import { History, LogOut, Menu, Plus, Radio } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { Badge, Button } from '../common';
import { SidebarTab } from './Sidebar';

interface AppHeaderProps {
  activeTab: SidebarTab;
  activityCount?: number;
  onOpenMobileMenu: () => void;
  onSelectTab: (tab: SidebarTab) => void;
  onCreateOrder?: () => void;
}

const TAB_TITLES: Record<SidebarTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Operations Dashboard',
    subtitle: 'Live work-order metrics and active floor queue',
  },
  'work-orders': {
    title: 'Work Orders Management',
    subtitle: 'Search, filter, create, assign, and progress work orders',
  },
  activity: {
    title: 'Activity Audit Log',
    subtitle: 'Latest 10 system events (history preserved even if orders are deleted)',
  },
};

export const AppHeader: React.FC<AppHeaderProps> = ({
  activeTab,
  activityCount = 0,
  onOpenMobileMenu,
  onSelectTab,
  onCreateOrder,
}) => {
  const { user, logout } = useAuth();
  const { isConnected } = useSocket();

  if (!user) return null;

  const isAdmin = user.role === 'ADMIN';
  const meta = TAB_TITLES[activeTab];

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="flex w-full flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open menu"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                {meta.title}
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
            <p className="text-xs text-slate-500">{meta.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {isAdmin && activeTab !== 'activity' && (
            <Button
              variant="secondary"
              size="md"
              onClick={() => onSelectTab('activity')}
              icon={<History className="h-4 w-4" />}
            >
              <span>Activity Audit</span>
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                {activityCount}
              </span>
            </Button>
          )}

          {isAdmin && onCreateOrder && (
            <Button
              size="md"
              onClick={onCreateOrder}
              icon={<Plus className="h-4 w-4" />}
            >
              New Work Order
            </Button>
          )}

          <div className="hidden h-7 w-px bg-slate-200 sm:block" />

          <div className="hidden items-center gap-2.5 sm:flex">
            <div className="text-right">
              <div className="flex items-center justify-end gap-1.5">
                <span className="text-xs font-semibold text-slate-800">{user.name}</span>
                <Badge tone={isAdmin ? 'indigo' : 'emerald'}>{user.role}</Badge>
              </div>
              <p className="text-[11px] text-slate-500">@{user.username}</p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={logout}
              icon={<LogOut className="h-3.5 w-3.5" />}
            >
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};
