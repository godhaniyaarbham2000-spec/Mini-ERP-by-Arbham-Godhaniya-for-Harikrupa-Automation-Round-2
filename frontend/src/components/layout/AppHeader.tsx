import React from 'react';
import { Factory, PanelLeftClose, PanelLeftOpen, Radio } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { Badge } from '../common';
import { SidebarTab } from './Sidebar';

interface AppHeaderProps {
  activeTab: SidebarTab;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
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

const getInitials = (name: string): string => {
  const clean = name.replace(/\(.*?\)/g, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

export const AppHeader: React.FC<AppHeaderProps> = ({
  activeTab,
  isSidebarOpen,
  onToggleSidebar,
}) => {
  const { user } = useAuth();
  const { isConnected } = useSocket();

  if (!user) return null;

  const isAdmin = user.role === 'ADMIN';
  const meta = TAB_TITLES[activeTab];
  const initials = getInitials(user.name);

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="flex w-full items-center justify-between gap-4 px-5 py-3.5">
        <div className="flex items-center gap-3.5">
          {!isSidebarOpen && (
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <Factory className="h-4 w-4" />
            </div>
          )}

          <button
            type="button"
            onClick={onToggleSidebar}
            title={isSidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
            aria-label={isSidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
          >
            {isSidebarOpen ? (
              <PanelLeftClose className="h-4 w-4" />
            ) : (
              <PanelLeftOpen className="h-4 w-4" />
            )}
          </button>

          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                {meta.title}
              </h1>
              <span
                title="Real-time WebSocket connection: updates dashboard automatically across open sessions"
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                  isConnected
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                    : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                }`}
              >
                <Radio className={`h-3 w-3 ${isConnected ? 'animate-pulse' : ''}`} />
                {isConnected ? 'Live Sync' : 'Reconnecting...'}
              </span>
            </div>
            <p className="text-xs text-slate-500">{meta.subtitle}</p>
          </div>
        </div>

        {/* Clean User Profile Pill with Avatar */}
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-3 py-1.5">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-sky-500 text-xs font-bold text-white shadow-xs">
            {initials}
            <span
              className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white"
              title="Active session"
            />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-900">{user.name}</span>
              <Badge tone={isAdmin ? 'indigo' : 'emerald'}>{user.role}</Badge>
            </div>
            <p className="text-[11px] text-slate-500">
              {user.email} • @{user.username}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};
