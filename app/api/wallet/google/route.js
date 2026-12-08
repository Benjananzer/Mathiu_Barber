import { NextResponse } from 'next/server';
import { getUsuario, baseUrl } from '@/lib/auth';
import { enlaceGoogleWallet } from '@/lib/wallet';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const base = baseUrl(req);
  const usuario = await getUsuario();
  if (!usuario) return NextResponse.redirect(`${base}/login?next=${encodeURIComponent('/cuenta')}`);
  try {
    const url = await enlaceGoogleWallet(usuario, base);
    if (!url) return NextResponse.json({ error: 'Google Wallet todavía no está configurado.' }, { status: 404 });
    return NextResponse.redirect(url);
  } catch (e) {
    console.error('Google Wallet:', e.message);
    return NextResponse.json({ error: 'No pudimos generar la tarjeta. Probá de nuevo.' }, { status: 500 });
  }
}
