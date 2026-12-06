import { NextResponse } from 'next/server';
import { getAuthenticatedUserFromCookies } from '@/lib/auth/serverAuth';

export async function GET() {
  const user = await getAuthenticatedUserFromCookies();
  return NextResponse.json({
    user,
    session: user ? { user } : null,
  });
}
