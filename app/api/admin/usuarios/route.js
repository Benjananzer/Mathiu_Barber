import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getUsuario } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const admin = await getUsuario();
  if (admin?.role !== 'admin') return NextResponse.json({ error: 'No autorizado' }, { status: 403 });

  const q = (new URL(req.url).searchParams.get('q') || '').trim().toLowerCase();
  if (q.length < 2) return NextResponse.json({ usuarios: [] });

  // Cada palabra tiene que aparecer en nombre, apellido, correo o teléfono (hasta 3 palabras)
  const [a = '', b = '', c = ''] = q.split(/\s+/).filter(Boolean);
  const p = (w) => `%${w}%`;

  const usuarios = await sql`
    select u.id, u.email, u.nombre, u.apellido, u.telefono, coalesce(sum(p.delta), 0)::int as puntos
    from users u left join puntos_mov p on p.user_id = u.id
    where lower(coalesce(u.nombre,'') || ' ' || coalesce(u.apellido,'') || ' ' || u.email || ' ' || coalesce(u.telefono,'')) like ${p(a)}
      and lower(coalesce(u.nombre,'') || ' ' || coalesce(u.apellido,'') || ' ' || u.email || ' ' || coalesce(u.telefono,'')) like ${p(b)}
      and lower(coalesce(u.nombre,'') || ' ' || coalesce(u.apellido,'') || ' ' || u.email || ' ' || coalesce(u.telefono,'')) like ${p(c)}
    group by u.id
    order by u.nombre nulls last, u.email
    limit 20`;
  return NextResponse.json({ usuarios });
}
