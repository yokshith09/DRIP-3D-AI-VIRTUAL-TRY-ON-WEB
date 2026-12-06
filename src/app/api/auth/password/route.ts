import { NextResponse } from 'next/server';
import { AuthError, updateUserPassword } from '@/lib/auth/users';
import { attachSessionCookie, getAuthenticatedUserFromCookies } from '@/lib/auth/serverAuth';

export async function POST(req: Request) {
  try {
    const currentUser = await getAuthenticatedUserFromCookies();
    if (!currentUser) {
      return NextResponse.json({ error: 'Authenticated session required.' }, { status: 401 });
    }

    const body = await req.json();
    const updatedUser = updateUserPassword(
      currentUser.email,
      body?.currentPassword,
      body?.newPassword
    );

    const res = NextResponse.json({ user: updatedUser });
    return await attachSessionCookie(res, updatedUser, req);
  } catch (err: any) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error('[AUTH PASSWORD ERROR]', err);
    return NextResponse.json({ error: 'Failed to update password.' }, { status: 500 });
  }
}
