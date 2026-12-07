import { NextResponse } from 'next/server';
import { baseUrl } from '@/lib/auth';

export async function POST(req) {
  const res = NextResponse.redirect(`${baseUrl(req)}/`, 303);
  res.cookies.delete('session');
  return res;
}
