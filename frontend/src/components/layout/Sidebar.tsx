import React from 'react';
import {
  ClipboardList,
  Factory,
  History,
  LayoutDashboard,
  LogOut,
  Radio,
  X,
} from 'lucide-react';
import { User } from '../../types/erp';
import { Badge } from '../common';

export type SidebarTab = 'dashboard' | 'work-orders' | 'activity';

interface SidebarProps {
  user: User;
  activeTab: SidebarTab;
  onSelectTab: (tab: SidebarTab) => void;
  activityCount: number;
  isConnected: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  activeTab,
  onSelectTab,
  activityCount,
  isConnected,
  mobileOpen,
  onCloseMobile,
  onLogout,
}) => {
  const isAdmin = user.role === 'ADMIN';

  const navItems: Array<{
    id: SidebarTab;
    label: string;
    icon: React.ElementType;
    badge?: number;
    adminOnly?: boolean;
  }> = [
    {
      id: 'dashboard',
      label: 'Operations Dashboard',
      icon: LayoutDashboard,
    },
    {
      id: 'work-orders',
      label: isAdmin ? 'All Work Orders' : 'My Work Orders',
      icon: ClipboardList,
    },
    {
      id: 'activity',
      label: 'Activity Audit',
      icon: History,
      badge: activityCount,
      adminOnly: true,
    },
  ];

  const visibleItems = navItems.filter((item) => !item.adminOnly || isAdmin);

  const handleSelect = (tab: SidebarTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full w-64 flex-col border-r border-slate-800 bg-slate-900 text-slate-100">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/25">
            <Factory className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-white">ApexMfg ERP</div>
            <div className="text-[11px] text-slate-400">Live Operations</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 space-y-1.5 px-3 py-5">
        <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Navigation
        </div>
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {item.label}
              </span>
              {typeof item.badge === 'number' && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-800 text-indigo-300 ring-1 ring-slate-700'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Status + User Card */}
      <div className="space-y-3 border-t border-slate-800 p-4">
        <div
          className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ${
            isConnected
              ? 'bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/25'
              : 'bg-amber-500/10 text-amber-300 ring-1 ring-amber-500/25'
          }`}
        >
          <Radio className={`h-3.5 w-3.5 ${isConnected ? 'animate-pulse' : ''}`} />
          <span>{isConnected ? 'Socket.IO Live Sync' : 'Reconnecting...'}</span>
        </div>

        <div className="rounded-xl bg-slate-800/80 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-white">{user.name}</span>
            <Badge tone={isAdmin ? 'indigo' : 'emerald'}>{user.role}</Badge>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-slate-400">@{user.username}</p>
          <button
            type="button"
            onClick={onLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile slide-in sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseMobile();
          }}
        >
          {sidebarContent}
        </div>
      )}
    </>
  );
};
