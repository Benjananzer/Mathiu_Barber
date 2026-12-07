import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { CONFIG } from '@/lib/config';
import { getUsuario } from '@/lib/auth';

const err = (msg, status = 400) => NextResponse.json({ error: msg }, { status });

export async function PUT(req) {
  const admin = await getUsuario();
  if (admin?.role !== 'admin') return err('No autorizado', 403);
  const b = await req.json().catch(() => ({}));

  const out = {};
  for (const s of CONFIG.servicios) {
    const n = Number(b.precios?.[s.id]);
    if (!Number.isInteger(n) || n < 0 || n > 10000000) return err(`Precio inválido para ${s.nombre}.`);
    out[s.id] = n;
  }
  await sql`insert into ajustes (clave, valor) values ('precios', ${JSON.stringify(out)}::jsonb)
            on conflict (clave) do update set valor = excluded.valor`;
  return NextResponse.json({ ok: true, precios: out });
}
