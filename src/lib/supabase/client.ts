'use client';

async function requestAuth(url: string, options?: RequestInit) {
  try {
    const res = await fetch(url, {
      ...options,
      credentials: 'include',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } catch (err: any) {
    return {
      ok: false,
      status: 0,
      data: { error: err?.message || 'Network error while contacting authentication service.' },
    };
  }
}

export function createClient() {
  return {
    auth: {
      async getUser() {
        const { ok, data } = await requestAuth('/api/auth/session', { method: 'GET' });
        return { data: { user: ok ? data.user ?? null : null }, error: null };
      },
      async getSession() {
        const { ok, data } = await requestAuth('/api/auth/session', { method: 'GET' });
        return { data: { session: ok ? data.session ?? null : null }, error: null };
      },
      async signInWithPassword(creds: { email: string; password: string }) {
        const { ok, data } = await requestAuth('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify(creds),
        });
        if (!ok) {
          return { data: { user: null, session: null }, error: { message: data.error || 'Invalid login credentials.' } };
        }
        return { data: { user: data.user, session: { user: data.user } }, error: null };
      },
      async signUp(creds: { email: string; password: string }) {
        const { ok, data } = await requestAuth('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify(creds),
        });
        if (!ok) {
          return { data: { user: null, session: null }, error: { message: data.error || 'Registration failed.' } };
        }
        return { data: { user: data.user, session: { user: data.user } }, error: null };
      },
      async signOut(opts?: { scope?: 'global' | 'others' }) {
        await requestAuth('/api/auth/logout', {
          method: 'POST',
          body: JSON.stringify(opts || {}),
        });
        return { error: null };
      },
    },
    from(_table: string) {
      return {
        upsert: async (_values?: unknown, _options?: unknown) => ({ data: null, error: null }),
        select: async (_columns?: string) => ({ data: null, error: null }),
      };
    },
  };
}
