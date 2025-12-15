import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function POST(req: NextRequest) {
  try {
    const { access_token, refresh_token } = await req.json();
    if (!access_token || !refresh_token) {
      return NextResponse.json({ error: 'Missing tokens' }, { status: 400 });
    }

    const res = NextResponse.json({ ok: true });
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get: (name: string) => req.cookies.get(name)?.value,
          set: (name: string, value: string, options) => {
            res.cookies.set({ name, value, ...options });
          },
          remove: (name: string, options) => {
            res.cookies.set({ name, value: '', ...options });
          },
        },
      }
    );

    await supabase.auth.setSession({ access_token, refresh_token });
    return res;
  } catch (e) {
    return NextResponse.json({ error: 'Failed to set session' }, { status: 500 });
  }
}
