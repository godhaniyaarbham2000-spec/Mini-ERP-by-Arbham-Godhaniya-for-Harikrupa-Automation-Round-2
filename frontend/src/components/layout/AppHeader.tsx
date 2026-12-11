import React, { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  ChevronDown,
  LogOut,
  Mail,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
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

const getDisplayName = (name: string): string => {
  return name.replace(/\(.*?\)/g, '').trim() || name;
};

export const AppHeader: React.FC<AppHeaderProps> = ({
  activeTab,
  isSidebarOpen,
  onToggleSidebar,
}) => {
  const { user, logout } = useAuth();
  const { isConnected } = useSocket();
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!profileOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setProfileOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [profileOpen]);

  if (!user) return null;

  const isAdmin = user.role === 'ADMIN';
  const meta = TAB_TITLES[activeTab];
  const initials = getInitials(user.name);
  const cleanName = getDisplayName(user.name);
  const designation = isAdmin ? 'Plant Operations Manager' : 'Production Floor Operator';
  const scopeNote = isAdmin
    ? 'Full access: manage orders, assign operators & audit history'
    : 'Floor access: view assigned orders & update sequential status';

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="flex w-full items-center justify-between gap-4 px-5 py-3.5">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onToggleSidebar}
            title={isSidebarOpen ? 'Collapse sidebar to icons' : 'Expand sidebar'}
            aria-label={isSidebarOpen ? 'Collapse sidebar to icons' : 'Expand sidebar'}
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
                {isConnected ? 'Live Sync' : 'Connecting...'}
              </span>
            </div>
            <p className="text-xs text-slate-500">{meta.subtitle}</p>
          </div>
        </div>

        {/* Interactive User Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            aria-expanded={profileOpen}
            className={`flex items-center gap-3 rounded-2xl border px-3 py-1.5 text-left transition ${
              profileOpen
                ? 'border-sky-300 bg-sky-50/70 ring-2 ring-sky-100'
                : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-white'
            }`}
          >
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-sky-500 text-xs font-bold text-white shadow-xs">
              {initials}
              <span
                className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white"
                title="Online"
              />
            </div>
            <div className="hidden leading-tight sm:block">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">{cleanName}</span>
                <Badge tone={isAdmin ? 'indigo' : 'emerald'}>{user.role}</Badge>
              </div>
              <p className="text-[11px] text-slate-500">{designation}</p>
            </div>
            <ChevronDown
              className={`h-4 w-4 text-slate-400 transition-transform ${
                profileOpen ? 'rotate-180 text-sky-600' : ''
              }`}
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
              {/* Top Profile Banner */}
              <div className="flex items-center gap-3.5 border-b border-slate-100 bg-gradient-to-r from-sky-50/80 to-indigo-50/60 p-4">
                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-sky-500 text-sm font-bold text-white shadow-sm">
                  {initials}
                  <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-bold text-slate-900">{cleanName}</p>
                    <Badge tone={isAdmin ? 'indigo' : 'emerald'}>{user.role}</Badge>
                  </div>
                  <p className="truncate text-xs font-medium text-sky-700">{designation}</p>
                </div>
              </div>

              {/* Details List */}
              <div className="space-y-3 p-4 text-xs">
                <div className="flex items-start gap-2.5 text-slate-600">
                  <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <div>
                    <div className="font-semibold text-slate-800">Role &amp; Permissions</div>
                    <div className="mt-0.5 text-slate-500">{scopeNote}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-slate-600">
                  <UserIcon className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>
                    Username: <strong className="font-mono text-slate-800">@{user.username}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2.5 text-slate-600">
                  <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="truncate">{user.email}</span>
                </div>

                <div className="flex items-center gap-2.5 text-slate-600">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
                  <span>Authenticated via JWT (Per-Tab Session)</span>
                </div>
              </div>

              {/* Footer Action */}
              <div className="border-t border-slate-100 bg-slate-50/70 p-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out of Session
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
