import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';
import {
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
} from './session';
import { getStoredUserById, type SafeAuthUser } from './users';

export async function getAuthenticatedUserFromCookies(): Promise<SafeAuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const user = getStoredUserById(payload.id);
  if (!user) return null;

  // Reject tokens invalidated by password change or session revocation
  if ((user.tokenVersion ?? 1) !== payload.v) return null;

  return user;
}

export function isSecureRequest(req: Request): boolean {
  const forwardedProto = req.headers.get('x-forwarded-proto');
  if (forwardedProto) {
    return forwardedProto.split(',')[0].trim() === 'https';
  }
  return req.url.startsWith('https://');
}

export async function attachSessionCookie(
  res: NextResponse,
  user: SafeAuthUser,
  req: Request
): Promise<NextResponse> {
  const token = await signSessionToken(user);
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    ...getSessionCookieOptions(),
    secure: isSecureRequest(req),
  });
  return res;
}
