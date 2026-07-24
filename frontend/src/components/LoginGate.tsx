'use client';

import { useState } from 'react';
import { useAuth } from './AuthProvider';

/**
 * Minimal auth gate. Renders children when authenticated; otherwise a login /
 * register form. The seeded demo credentials are shown for convenience.
 */
export function LoginGate({ children }: { children: React.ReactNode }) {
  const { user, loading, login, register, error } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('admin@mydreamteam.dev');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('Password123!');
  const [busy, setBusy] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-400">Loading…</div>
    );
  }

  if (user) return <>{children}</>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === 'login') await login(email, password);
      else await register(email, name, password);
    } catch {
      /* error surfaced via context */
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="card w-full max-w-md p-8 animate-fade-in">
        <h1 className="text-2xl font-bold text-white">My Dream Team</h1>
        <p className="mt-1 text-sm text-slate-400">
          {mode === 'login' ? 'Sign in to generate teams' : 'Create an account'}
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="label">Email</label>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          {mode === 'register' && (
            <div>
              <label className="label">Name</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
              />
            </div>
          )}
          <div>
            <label className="label">Password</label>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>

          {error && <p className="text-sm text-accent-red">{error}</p>}

          <button type="submit" className="btn-primary w-full" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <button
          className="mt-4 text-sm text-brand-hover hover:underline"
          onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
        >
          {mode === 'login' ? 'Need an account? Register' : 'Have an account? Sign in'}
        </button>

        <p className="mt-6 rounded-lg bg-surface-overlay p-3 text-xs text-slate-400">
          Demo login: <span className="text-slate-200">admin@mydreamteam.dev</span> /{' '}
          <span className="text-slate-200">Password123!</span>
        </p>
      </div>
    </div>
  );
}
