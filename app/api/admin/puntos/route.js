import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { CONFIG } from '@/lib/config';
import { getUsuario, puntosDe } from '@/lib/auth';
import { sincronizarWallet } from '@/lib/wallet';

export async function POST(req) {
  const admin = await getUsuario();
  if (admin?.role !== 'admin') return NextResponse.json({ error: 'No autorizado' }, { status: 403 });

  const b = await req.json().catch(() => ({}));
  const userId = Number(b.userId);
  if (!Number.isInteger(userId)) return NextResponse.json({ error: 'Cliente inválido.' }, { status: 400 });

  const existe = await sql`select id from users where id = ${userId}`;
  if (!existe[0]) return NextResponse.json({ error: 'Cliente no encontrado.' }, { status: 404 });

  let delta, motivo;
  if (b.canje) {
    if ((await puntosDe(userId)) < CONFIG.puntos.gratis) {
      return NextResponse.json({ error: `Necesita ${CONFIG.puntos.gratis} puntos para el corte gratis.` }, { status: 400 });
    }
    delta = -CONFIG.puntos.gratis;
    motivo = 'canje corte gratis';
  } else {
    delta = Number(b.delta);
    if (!Number.isInteger(delta) || delta === 0 || Math.abs(delta) > 20) {
      return NextResponse.json({ error: 'Cantidad inválida (entre -20 y 20).' }, { status: 400 });
    }
    motivo = String(b.motivo || (delta > 0 ? 'ajuste del barbero' : 'resta del barbero')).slice(0, 100);
  }

  await sql`insert into puntos_mov (user_id, delta, motivo, creado_por) values (${userId}, ${delta}, ${motivo}, ${admin.id})`;
  await sincronizarWallet(userId);
  return NextResponse.json({ ok: true, puntos: await puntosDe(userId) });
}
