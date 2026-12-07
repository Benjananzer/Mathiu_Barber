import { NextResponse } from 'next/server';
import { horasLibres } from '@/lib/turnos';
import { diasDisponibles } from '@/lib/fechas';
import { getHorario, getBloqueos } from '@/lib/horarios';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const fecha = new URL(req.url).searchParams.get('fecha') || '';
  const [h, bl] = await Promise.all([getHorario(), getBloqueos()]);
  if (!diasDisponibles(h, bl).includes(fecha)) return NextResponse.json({ error: 'Día no disponible' }, { status: 400 });
  return NextResponse.json({ horas: await horasLibres(fecha) });
}
