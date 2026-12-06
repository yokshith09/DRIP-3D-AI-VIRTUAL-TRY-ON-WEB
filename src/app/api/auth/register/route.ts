import { NextResponse } from 'next/server';
import { AuthError, registerUser } from '@/lib/auth/users';
import { attachSessionCookie } from '@/lib/auth/serverAuth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    const rate = checkRateLimit(`auth:register:${clientIp}`, 10, 60 * 1000);
    if (!rate.success) {
      return NextResponse.json(
        { error: 'Too many registration attempts. Please wait and try again.' },
        { status: 429, headers: { 'Retry-After': Math.ceil(rate.resetMs / 1000).toString() } }
      );
    }

    const body = await req.json();
    const user = registerUser(body?.email, body?.password);
    const res = NextResponse.json({ user }, { status: 201 });
    return await attachSessionCookie(res, user, req);
  } catch (err: any) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error('[AUTH REGISTER ERROR]', err);
    return NextResponse.json({ error: 'Unable to create account right now.' }, { status: 500 });
  }
}
