import { NextResponse } from 'next/server';
import {
  attachSessionCookie,
  getAuthenticatedUserFromCookies,
  isSecureRequest,
} from '@/lib/auth/serverAuth';
import { SESSION_COOKIE_NAME } from '@/lib/auth/session';
import { bumpTokenVersion } from '@/lib/auth/users';

export async function POST(req: Request) {
  try {
    let scope = 'global';
    try {
      const body = await req.json();
      if (body?.scope === 'others') scope = 'others';
    } catch {
      // Empty body is expected on standard sign out
    }

    if (scope === 'others') {
      const currentUser = await getAuthenticatedUserFromCookies();
      if (!currentUser) {
        return NextResponse.json({ error: 'Not authenticated.' }, { status: 401 });
      }
      const updated = bumpTokenVersion(currentUser.id) || currentUser;
      const res = NextResponse.json({ success: true });
      return await attachSessionCookie(res, updated, req);
    }

    const res = NextResponse.json({ success: true });
    res.cookies.set(SESSION_COOKIE_NAME, '', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: isSecureRequest(req),
      maxAge: 0,
    });
    return res;
  } catch (err: any) {
    console.error('[AUTH LOGOUT ERROR]', err);
    return NextResponse.json({ error: 'Unable to sign out.' }, { status: 500 });
  }
}
