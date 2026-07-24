'use client';

import { useAuth } from './AuthProvider';

export function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="sticky top-0 z-20 border-b border-surface-border bg-surface/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-sm font-black text-white">
            11
          </div>
          <span className="text-lg font-bold text-white">My Dream Team</span>
          <span className="badge ml-2 bg-surface-overlay text-slate-400">Optimizer</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          {user && <span className="hidden text-slate-400 sm:inline">{user.email}</span>}
          <button className="btn-ghost" onClick={logout}>
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
