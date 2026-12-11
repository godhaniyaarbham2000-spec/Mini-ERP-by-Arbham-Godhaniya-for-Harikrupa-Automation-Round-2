import React, { useState } from 'react';
import { Factory, Lock, ShieldCheck, User as UserIcon } from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import { Button, Card, Input } from '../components/common';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const DEMO_ACCOUNTS = [
  {
    label: 'Admin',
    username: 'admin',
    password: 'Admin@123',
    description: 'Full access: manage orders, assign operators & view audit',
  },
  {
    label: 'Operator A',
    username: 'operator1',
    password: 'Operator@123',
    description: 'Aarav Mehta — view assigned orders & progress status',
  },
  {
    label: 'Operator B',
    username: 'operator2',
    password: 'Operator@123',
    description: 'Priya Sharma — view assigned orders & progress status',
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
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-indigo-50/40 to-slate-100 p-4">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md">
            <Factory className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            ApexMfg Mini ERP
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Work Orders &amp; Live Operations Portal
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <Input
              label="Username or Email"
              name="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username (e.g. admin)"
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
              placeholder="Enter password"
              leftIcon={<Lock className="h-4 w-4" />}
              autoComplete="current-password"
              required
            />

            <Button type="submit" loading={submitting} className="w-full" size="lg">
              Sign In
            </Button>
          </form>
        </Card>

        <Card
          title="Demo Evaluation Accounts"
          subtitle="Click a role below to autofill credentials (per-tab session)"
        >
          <div className="space-y-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.username}
                type="button"
                onClick={() => applyDemoCredentials(acc.username, acc.password)}
                className="flex w-full items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left transition hover:border-indigo-300 hover:bg-indigo-50/50"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                    <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />
                    {acc.label}
                    <span className="font-mono text-[11px] font-normal text-slate-500">
                      ({acc.username})
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">{acc.description}</p>
                </div>
                <span className="shrink-0 rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-indigo-600 ring-1 ring-indigo-200">
                  Use
                </span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
