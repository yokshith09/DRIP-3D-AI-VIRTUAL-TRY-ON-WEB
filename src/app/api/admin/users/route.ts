import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { listSafeUsers } from '@/lib/auth/users';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user || user.email?.toLowerCase() !== 'admin@drip.com') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    return NextResponse.json({ users: listSafeUsers() });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
