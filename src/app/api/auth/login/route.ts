import { NextResponse } from 'next/server';
import { authenticateUser } from '@/lib/auth/users';
import { attachSessionCookie } from '@/lib/auth/serverAuth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    const rate = checkRateLimit(`auth:login:${clientIp}`, 15, 60 * 1000);
    if (!rate.success) {
      return NextResponse.json(
        { error: 'Too many login attempts. Please wait and try again.' },
        { status: 429, headers: { 'Retry-After': Math.ceil(rate.resetMs / 1000).toString() } }
      );
    }

    const body = await req.json();
    const user = authenticateUser(body?.email, body?.password);
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ user });
    return await attachSessionCookie(res, user, req);
  } catch (err: any) {
    console.error('[AUTH LOGIN ERROR]', err);
    return NextResponse.json({ error: 'Unable to sign in right now.' }, { status: 500 });
  }
}
