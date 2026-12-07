import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { checkPassword, firmarSesion, opcionesCookie, rutaSegura } from '@/lib/auth';

const err = (msg, status = 400) => NextResponse.json({ error: msg }, { status });

export async function POST(req) {
  const { email: raw, password, next } = await req.json().catch(() => ({}));
  const email = String(raw || '').trim().toLowerCase();
  if (!email || !password) return err('Ingresá tu correo y tu contraseña.');

  const r = await sql`select id, password_hash from users where email = ${email}`;
  const u = r[0];
  if (u && !u.password_hash) {
    return err('Esta cuenta todavía no tiene contraseña. Tocá "Crear cuenta" y usá este mismo correo para definirla.', 401);
  }
  if (!u || !checkPassword(String(password), u.password_hash)) {
    return err('Correo o contraseña incorrectos.', 401);
  }

  const res = NextResponse.json({ ok: true, next: rutaSegura(next) });
  res.cookies.set('session', await firmarSesion(u.id), opcionesCookie);
  return res;
}
