'use client';

import { AuthUser, GenerationConfig, GenerationResult, Match, Player } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
const TOKEN_KEY = 'mdt_token';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(`${API_URL}/api${path}`, { ...options, headers });
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const err = body?.error;
    throw new ApiError(res.status, err?.message ?? res.statusText, err?.details);
  }
  return body as T;
}

export const api = {
  // Auth
  login(email: string, password: string) {
    return request<{ token: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },
  register(email: string, name: string, password: string) {
    return request<{ token: string; user: AuthUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, name, password }),
    });
  },
  me() {
    return request<{ user: AuthUser }>('/auth/me');
  },

  // Matches & players
  listMatches() {
    return request<{ data: Match[] }>('/matches');
  },
  getMatch(id: string) {
    return request<{ data: Match }>(`/matches/${id}`);
  },
  listPlayers(matchId: string) {
    return request<{ data: Player[] }>(`/players?matchId=${encodeURIComponent(matchId)}`);
  },

  // Generation (inline)
  generate(matchId: string, config: GenerationConfig) {
    return request<{ data: GenerationResult }>('/generate', {
      method: 'POST',
      body: JSON.stringify({ matchId, async: false, config }),
    });
  },

  // Generation (async job)
  generateAsync(matchId: string, config: GenerationConfig) {
    return request<{ data: { jobId: string; status: string } }>('/generate', {
      method: 'POST',
      body: JSON.stringify({ matchId, async: true, config }),
    });
  },

  // Export — returns the API URL for a direct download form-post.
  exportUrl() {
    return `${API_URL}/api/export`;
  },
};

export { API_URL };
