import { NextResponse } from 'next/server';
import { baseUrl } from '@/lib/auth';

// Ya no se usan links por correo para iniciar sesión.
export async function GET(req) {
  return NextResponse.redirect(`${baseUrl(req)}/login`);
}
