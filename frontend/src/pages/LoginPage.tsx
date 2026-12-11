import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Factory,
  Lock,
  Radio,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import { Button, Input } from '../components/common';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'Role-Based Access Control',
    desc: 'Separate workspaces and API permissions for Plant Admins and Floor Operators.',
    tone: 'bg-indigo-100 text-indigo-700',
  },
  {
    icon: Radio,
    title: 'Real-Time Operations Sync',
    desc: 'Instant Socket.IO updates across active sessions without manual refresh.',
    tone: 'bg-sky-100 text-sky-700',
  },
  {
    icon: Activity,
    title: 'Complete Audit Trail',
    desc: 'Every creation, assignment, status transition, and deletion stays logged.',
    tone: 'bg-emerald-100 text-emerald-700',
  },
];

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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

  return (
    <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-12">
      {/* Left Light-Themed Operations Showcase Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-slate-200/80 bg-gradient-to-br from-sky-50 via-indigo-50/60 to-white p-12 lg:col-span-6 lg:flex xl:p-16">
        <div className="pointer-events-none absolute -top-28 -left-28 h-96 w-96 rounded-full bg-sky-200/45 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-10 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-md shadow-indigo-500/20">
            <Factory className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              ApexMfg Mini ERP
            </span>
            <p className="text-xs font-medium text-slate-500">
              Manufacturing Operations Suite
            </p>
          </div>
        </div>

        {/* Hero + Floating Feature Cards */}
        <div className="relative z-10 max-w-xl space-y-7">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/90 px-3.5 py-1 text-xs font-semibold text-sky-700 shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Live Shop-Floor Operations
            </span>
            <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight text-slate-900 xl:text-[42px]">
              Precision work-order control in real time.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Coordinate production schedules, monitor operator progress, and maintain full
              operational visibility from a single unified workspace.
            </p>
          </div>

          <div className="space-y-3">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white/85 p-4 shadow-xs backdrop-blur-xs transition hover:border-sky-200 hover:shadow-sm"
                >
                  <div className={`mt-0.5 rounded-xl p-2.5 ${item.tone}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">{item.title}</h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between border-t border-slate-200/80 pt-5 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            PostgreSQL · Express · React · Socket.IO
          </span>
          <span>v1.0 Operations Portal</span>
        </div>
      </div>

      {/* Right Clean Sign-In Panel */}
      <div className="flex flex-col items-center justify-center bg-slate-50/40 px-6 py-12 sm:px-10 lg:col-span-6">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Brand Header */}
          <div className="flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-sm">
              <Factory className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                ApexMfg Mini ERP
              </h1>
              <p className="text-xs text-slate-500">Work Orders &amp; Live Operations</p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200/90 bg-white p-8 shadow-xl shadow-slate-200/60 sm:p-10">
            <div className="mb-7">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Welcome back
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                Sign in with your account credentials to continue.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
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
                placeholder="Enter your username or email"
                leftIcon={<UserIcon className="h-4 w-4" />}
                autoComplete="username"
                required
              />

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-10 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  loading={submitting}
                  className="w-full"
                  size="lg"
                  icon={<ArrowRight className="h-4 w-4" />}
                >
                  Sign In
                </Button>
              </div>
            </form>
          </div>

          <p className="text-center text-xs text-slate-400">
            ApexMfg Operations Portal · Demo credentials are documented in{' '}
            <span className="font-mono font-medium text-slate-500">README.md</span>
          </p>
        </div>
      </div>
    </div>
  );
};
