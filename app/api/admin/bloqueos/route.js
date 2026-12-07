import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getUsuario } from '@/lib/auth';
import { getBloqueos } from '@/lib/horarios';
import { aISO, hoyAR } from '@/lib/fechas';

const err = (msg, status = 400) => NextResponse.json({ error: msg }, { status });

export async function POST(req) {
  const admin = await getUsuario();
  if (admin?.role !== 'admin') return err('No autorizado', 403);

  const b = await req.json().catch(() => ({}));
  const fecha = String(b.fecha || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || fecha < hoyAR()) return err('Elegí una fecha válida (de hoy en adelante).');
  const horas = [...new Set(b.horas || [])].filter((h) => /^([01]\d|2[0-3]):[0-5]\d$/.test(h));
  const motivo = String(b.motivo || '').trim().slice(0, 100) || null;

  // sin horas = se bloquea todo el día
  const filas = horas.length ? horas : [null];
  for (const hora of filas) {
    await sql`insert into bloqueos (fecha, hora, motivo) values (${fecha}::date, ${hora}, ${motivo}) on conflict do nothing`;
  }

  // ¿había turnos ya tomados en lo que se bloqueó?
  let conflictos = 0;
  if (!horas.length) {
    const r = await sql`select count(*)::int as n from turnos where estado in ('pendiente','confirmado')
                        and fecha_hora between ${aISO(fecha, '00:00')} and ${aISO(fecha, '23:59')}`;
    conflictos = r[0].n;
  } else {
    for (const h of horas) {
      const r = await sql`select count(*)::int as n from turnos where estado in ('pendiente','confirmado') and fecha_hora = ${aISO(fecha, h)}`;
      conflictos += r[0].n;
    }
  }
  return NextResponse.json({ ok: true, conflictos, bloqueos: await getBloqueos() });
}

export async function DELETE(req) {
  const admin = await getUsuario();
  if (admin?.role !== 'admin') return err('No autorizado', 403);
  const { id } = await req.json().catch(() => ({}));
  if (!Number.isInteger(Number(id))) return err('Bloqueo inválido.');
  await sql`delete from bloqueos where id = ${Number(id)}`;
  return NextResponse.json({ ok: true, bloqueos: await getBloqueos() });
}
