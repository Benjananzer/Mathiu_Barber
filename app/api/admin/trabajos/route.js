import { NextResponse } from 'next/server';
import { del } from '@vercel/blob';
import { sql } from '@/lib/db';
import { getUsuario } from '@/lib/auth';
import { getTrabajos } from '@/lib/trabajos';

const err = (msg, status = 400) => NextResponse.json({ error: msg }, { status });

async function soloAdmin() {
  const a = await getUsuario();
  return a?.role === 'admin';
}

const urlValida = (u) => {
  try { return new URL(u).hostname.endsWith('.public.blob.vercel-storage.com'); } catch { return false; }
};

export async function POST(req) {
  if (!(await soloAdmin())) return err('No autorizado', 403);
  const b = await req.json().catch(() => ({}));
  const tipo = b.tipo === 'video' ? 'video' : 'foto';
  const titulo = String(b.titulo || '').trim().slice(0, 80);
  if (!urlValida(b.url)) return err('Archivo inválido.');
  await sql`insert into trabajos (tipo, titulo, url) values (${tipo}, ${titulo}, ${b.url})`;
  return NextResponse.json({ ok: true, trabajos: await getTrabajos() });
}

export async function PATCH(req) {
  if (!(await soloAdmin())) return err('No autorizado', 403);
  const b = await req.json().catch(() => ({}));
  if (!Number.isInteger(Number(b.id))) return err('Trabajo inválido.');
  await sql`update trabajos set titulo = ${String(b.titulo || '').trim().slice(0, 80)} where id = ${Number(b.id)}`;
  return NextResponse.json({ ok: true, trabajos: await getTrabajos() });
}

export async function DELETE(req) {
  if (!(await soloAdmin())) return err('No autorizado', 403);
  const b = await req.json().catch(() => ({}));
  if (!Number.isInteger(Number(b.id))) return err('Trabajo inválido.');
  const r = await sql`delete from trabajos where id = ${Number(b.id)} returning url`;
  if (r[0]) { try { await del(r[0].url); } catch (e) { console.error('No se pudo borrar el archivo', e); } }
  return NextResponse.json({ ok: true, trabajos: await getTrabajos() });
}
