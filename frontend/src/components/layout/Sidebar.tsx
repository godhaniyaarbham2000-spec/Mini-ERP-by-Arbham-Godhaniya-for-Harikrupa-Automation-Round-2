import React from 'react';
import {
  ClipboardList,
  Factory,
  History,
  LayoutDashboard,
  LogOut,
} from 'lucide-react';
import { User } from '../../types/erp';

export type SidebarTab = 'dashboard' | 'work-orders' | 'activity';

interface SidebarProps {
  user: User;
  activeTab: SidebarTab;
  onSelectTab: (tab: SidebarTab) => void;
  activityCount: number;
  isOpen: boolean;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  activeTab,
  onSelectTab,
  activityCount,
  isOpen,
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

  if (!isOpen) return null;

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white text-slate-800">
      {/* Brand */}
      <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
          <Factory className="h-5 w-5" />
        </div>
        <div>
          <div className="text-sm font-bold tracking-tight text-slate-900">ApexMfg ERP</div>
          <div className="text-[11px] text-slate-500">Live Operations</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5 px-3 py-5" aria-label="Main navigation">
        <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </div>
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                isActive
                  ? 'bg-sky-50 text-sky-700 ring-1 ring-sky-200'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className={`h-4 w-4 ${isActive ? 'text-sky-600' : 'text-slate-400'}`} />
                {item.label}
              </span>
              {typeof item.badge === 'number' && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    isActive
                      ? 'bg-sky-100 text-sky-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Sign Out */}
      <div className="border-t border-slate-200 p-4">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};
