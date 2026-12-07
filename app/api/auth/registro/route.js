import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { hashPassword, firmarSesion, opcionesCookie, rutaSegura } from '@/lib/auth';
import { emailValido, soloDigitos } from '@/lib/turnos';

const err = (msg, status = 400) => NextResponse.json({ error: msg }, { status });

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const nombre = String(b.nombre || '').trim().slice(0, 60);
  const apellido = String(b.apellido || '').trim().slice(0, 60);
  const telefono = soloDigitos(b.telefono);
  const email = String(b.email || '').trim().toLowerCase();
  const password = String(b.password || '');

  if (!nombre || !apellido) return err('Completá nombre y apellido.');
  if (telefono.length < 8 || telefono.length > 15) return err('Ingresá un teléfono válido.');
  if (!emailValido(email)) return err('Ingresá un correo válido.');
  if (password.length < 8) return err('La contraseña debe tener al menos 8 caracteres.');

  const ex = await sql`select id, password_hash from users where email = ${email}`;
  let id;
  if (ex[0]) {
    if (ex[0].password_hash) return err('Ya existe una cuenta con ese correo. Iniciá sesión.', 409);
    // cuenta sin contraseña (creada antes): se completa con estos datos
    await sql`update users set nombre = ${nombre}, apellido = ${apellido}, telefono = ${telefono},
              password_hash = ${hashPassword(password)} where id = ${ex[0].id}`;
    id = ex[0].id;
  } else {
    const r = await sql`insert into users (email, nombre, apellido, telefono, password_hash)
                        values (${email}, ${nombre}, ${apellido}, ${telefono}, ${hashPassword(password)}) returning id`;
    id = r[0].id;
  }

  const res = NextResponse.json({ ok: true, next: rutaSegura(b.next) });
  res.cookies.set('session', await firmarSesion(id), opcionesCookie);
  return res;
}
