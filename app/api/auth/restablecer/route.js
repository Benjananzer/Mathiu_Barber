import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { hash, hashPassword, firmarSesion, opcionesCookie } from '@/lib/auth';

const err = (msg, status = 400) => NextResponse.json({ error: msg }, { status });

export async function POST(req) {
  const { token, password } = await req.json().catch(() => ({}));
  if (String(password || '').length < 8) return err('La contraseña debe tener al menos 8 caracteres.');

  const r = await sql`
    update login_tokens set usado = true
    where token_hash = ${hash(String(token || ''))} and usado = false and expira_en > now()
    returning email`;
  if (!r[0]) return err('El link venció o ya se usó. Pedí uno nuevo.');

  const u = await sql`update users set password_hash = ${hashPassword(String(password))} where email = ${r[0].email} returning id`;
  if (!u[0]) return err('No encontramos la cuenta.');

  const res = NextResponse.json({ ok: true, next: '/cuenta' });
  res.cookies.set('session', await firmarSesion(u[0].id), opcionesCookie);
  return res;
}
