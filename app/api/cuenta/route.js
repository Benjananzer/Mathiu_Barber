import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getUsuario } from '@/lib/auth';
import { soloDigitos } from '@/lib/turnos';

const err = (msg, status = 400) => NextResponse.json({ error: msg }, { status });

export async function PUT(req) {
  const usuario = await getUsuario();
  if (!usuario) return err('Iniciá sesión.', 401);
  const b = await req.json().catch(() => ({}));
  const nombre = String(b.nombre || '').trim().slice(0, 60);
  const apellido = String(b.apellido || '').trim().slice(0, 60);
  const telefono = soloDigitos(b.telefono);
  if (!nombre || !apellido) return err('Completá nombre y apellido.');
  if (telefono.length < 8 || telefono.length > 15) return err('Ingresá un teléfono válido.');
  await sql`update users set nombre = ${nombre}, apellido = ${apellido}, telefono = ${telefono} where id = ${usuario.id}`;
  return NextResponse.json({ ok: true });
}
