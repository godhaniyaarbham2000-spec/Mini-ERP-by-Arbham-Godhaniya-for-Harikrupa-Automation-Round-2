import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  Factory,
  Lock,
  Radio,
  ShieldCheck,
  User as UserIcon,
  Wrench,
} from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import { Button, Input } from '../components/common';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const DEMO_ACCOUNTS = [
  {
    label: 'Plant Admin',
    roleTag: 'ADMIN',
    username: 'admin',
    password: 'Admin@123',
    description: 'Create, assign, edit, delete orders & inspect audit trail',
    accent: 'border-indigo-200 bg-indigo-50/70 hover:border-indigo-400 hover:bg-indigo-50',
    badgeClass: 'bg-indigo-600 text-white',
  },
  {
    label: 'Operator A',
    roleTag: 'OPERATOR',
    username: 'operator1',
    password: 'Operator@123',
    description: 'Aarav Mehta — view assigned orders & update status',
    accent: 'border-emerald-200 bg-emerald-50/70 hover:border-emerald-400 hover:bg-emerald-50',
    badgeClass: 'bg-emerald-600 text-white',
  },
  {
    label: 'Operator B',
    roleTag: 'OPERATOR',
    username: 'operator2',
    password: 'Operator@123',
    description: 'Priya Sharma — view assigned orders & update status',
    accent: 'border-sky-200 bg-sky-50/70 hover:border-sky-400 hover:bg-sky-50',
    badgeClass: 'bg-sky-600 text-white',
  },
];

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'Role-Based Access Control',
    desc: 'JWT-secured APIs separating Admin controls from Operator floor actions.',
  },
  {
    icon: Radio,
    title: 'Real-Time Operations Sync',
    desc: 'Live Socket.IO updates across connected sessions without page refresh.',
  },
  {
    icon: Activity,
    title: 'Immutable Audit Trail',
    desc: 'Every creation, assignment, status change, and deletion is preserved.',
  },
];

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const user = await login(username, password);
      showToast(`Signed in as ${user.name}`, 'success');
    } catch (err) {
      const message = getApiErrorMessage(err, 'Invalid username or password.');
      setError(message);
      showToast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const applyDemoCredentials = (demoUsername: string, demoPassword: string) => {
    setUsername(demoUsername);
    setPassword(demoPassword);
    setError(null);
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-slate-50 lg:grid-cols-12">
      {/* Left Brand & Operations Showcase Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-10 text-white lg:col-span-5 lg:flex xl:p-14">
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-indigo-600/25 blur-3xl" />
        <div className="pointer-events-none absolute right-0 bottom-0 h-80 w-80 rounded-full bg-sky-500/15 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-600/30">
            <Factory className="h-6 w-6 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight">ApexMfg Mini ERP</span>
            <p className="text-xs text-slate-400">Manufacturing Operations Suite</p>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-200">
              <Wrench className="h-3.5 w-3.5" />
              Production Floor Control
            </span>
            <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight xl:text-4xl">
              Manage work orders &amp; live plant operations in real time.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Track work order progress from scheduling to completion with instant multi-session
              synchronization and full auditability.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-xs"
                >
                  <div className="mt-0.5 rounded-lg bg-indigo-500/20 p-2 text-indigo-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400">
          <span>PostgreSQL + Prisma + Express + React</span>
          <span>Per-Tab Session Support</span>
        </div>
      </div>

      {/* Right Login & Demo Credentials Panel */}
      <div className="flex flex-col items-center justify-center px-5 py-10 sm:px-8 lg:col-span-7">
        <div className="w-full max-w-lg space-y-6">
          {/* Mobile Brand Header */}
          <div className="flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Factory className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">ApexMfg Mini ERP</h1>
              <p className="text-xs text-slate-500">Work Orders &amp; Live Operations Portal</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Sign in to Operations
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Use your credentials or pick a seeded demo account below.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <Input
                label="Username or Email"
                name="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. admin or operator1"
                leftIcon={<UserIcon className="h-4 w-4" />}
                autoComplete="username"
                required
              />

              <Input
                label="Password"
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                leftIcon={<Lock className="h-4 w-4" />}
                autoComplete="current-password"
                required
              />

              <div className="pt-1">
                <Button
                  type="submit"
                  loading={submitting}
                  className="w-full"
                  size="lg"
                  icon={<ArrowRight className="h-4 w-4" />}
                >
                  Sign In to Dashboard
                </Button>
              </div>
            </form>
          </div>

          {/* Quick Demo Accounts */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Quick Demo Accounts</h3>
                <p className="text-xs text-slate-500">
                  Click any card to autofill (supports Admin &amp; Operator in separate tabs)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.username}
                  type="button"
                  onClick={() => applyDemoCredentials(acc.username, acc.password)}
                  className={`group flex flex-col justify-between rounded-xl border p-3 text-left transition ${acc.accent}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-slate-900">{acc.label}</span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${acc.badgeClass}`}
                      >
                        {acc.roleTag}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-slate-600">{acc.username}</p>
                    <p className="mt-1.5 text-[11px] leading-snug text-slate-500">
                      {acc.description}
                    </p>
                  </div>
                  <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 group-hover:underline">
                    Fill credentials <ArrowRight className="h-3 w-3" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
