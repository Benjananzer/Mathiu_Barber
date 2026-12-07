import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getUsuario } from '@/lib/auth';

const err = (msg, status = 400) => NextResponse.json({ error: msg }, { status });

export async function PUT(req) {
  const admin = await getUsuario();
  if (admin?.role !== 'admin') return err('No autorizado', 403);

  const b = await req.json().catch(() => ({}));
  const diasAbiertos = [...new Set((b.diasAbiertos || []).map(Number))].filter((n) => Number.isInteger(n) && n >= 0 && n <= 6).sort();
  const horas = [...new Set(b.horas || [])].filter((h) => /^([01]\d|2[0-3]):[0-5]\d$/.test(h)).sort();
  const diasAdelante = Number(b.diasAdelante);

  if (!diasAbiertos.length) return err('Elegí al menos un día de atención.');
  if (!horas.length) return err('Agregá al menos un horario.');
  if (!Number.isInteger(diasAdelante) || diasAdelante < 1 || diasAdelante > 60) return err('Los días de anticipación deben estar entre 1 y 60.');

  const valor = JSON.stringify({ diasAbiertos, horas, diasAdelante });
  await sql`insert into ajustes (clave, valor) values ('horario', ${valor}::jsonb)
            on conflict (clave) do update set valor = excluded.valor`;
  return NextResponse.json({ ok: true, horario: { diasAbiertos, horas, diasAdelante } });
}
