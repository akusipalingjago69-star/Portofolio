import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(request: NextRequest) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();

  if (!token) {
    return NextResponse.json({ verified: false });
  }

  if (!supabaseUrl || !supabaseKey || !adminEmail) {
    return NextResponse.json({ verified: false, error: 'Supabase admin auth belum dikonfigurasi.' }, { status: 503 });
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await supabase.auth.getClaims(token);
  if (error || !data?.claims) {
    return NextResponse.json({ verified: false });
  }

  const { claims } = data;
  const authenticationMethods = claims.amr || [];
  const usedEmailLink = authenticationMethods.some((method) =>
    typeof method === 'string'
      ? method === 'otp' || method === 'magiclink'
      : method.method === 'otp' || method.method === 'magiclink'
  );
  const isAdmin = claims.email?.toLowerCase() === adminEmail
    && usedEmailLink;

  return NextResponse.json({ verified: isAdmin });
}