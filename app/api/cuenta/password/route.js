import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getUsuario, checkPassword, hashPassword } from '@/lib/auth';

const err = (msg, status = 400) => NextResponse.json({ error: msg }, { status });

export async function POST(req) {
  const usuario = await getUsuario();
  if (!usuario) return err('Iniciá sesión.', 401);
  const { actual, nueva } = await req.json().catch(() => ({}));
  if (String(nueva || '').length < 8) return err('La contraseña nueva debe tener al menos 8 caracteres.');

  const r = await sql`select password_hash from users where id = ${usuario.id}`;
  if (!checkPassword(String(actual || ''), r[0]?.password_hash)) return err('La contraseña actual no es correcta.', 401);

  await sql`update users set password_hash = ${hashPassword(String(nueva))} where id = ${usuario.id}`;
  return NextResponse.json({ ok: true });
}
