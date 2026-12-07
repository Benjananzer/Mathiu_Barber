import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { CONFIG } from '@/lib/config';
import { aISO, formatoTurno } from '@/lib/fechas';
import { baseUrl, getUsuario } from '@/lib/auth';
import { puedeCambiar, validarHorario, vencerPendientes, cerrarTurno } from '@/lib/turnos';
import { enviarMail, plantilla, esc } from '@/lib/mail';

const err = (msg, status = 400) => NextResponse.json({ error: msg }, { status });

export async function POST(req, { params }) {
  const { accion, fecha, hora } = await req.json().catch(() => ({}));
  await vencerPendientes();
  const admin = (await getUsuario())?.role === 'admin';

  const r = await sql`select * from turnos where token = ${params.token}`;
  const t = r[0];
  if (!t) return err('Turno no encontrado.', 404);
  const nombreServicio = CONFIG.servicios.find((s) => s.id === t.servicio)?.nombre || t.servicio;

  if (accion === 'confirmar') {
    if (t.estado === 'confirmado') return NextResponse.json({ ok: true });
    if (t.estado !== 'pendiente') return err('Este turno venció. Pedí uno nuevo desde la página.');

    await sql`update turnos set estado = 'confirmado', expira_en = null where id = ${t.id}`;

    const transf = t.pago === 'transferencia'
      ? `<br>Pagás por transferencia al alias <b>${esc(CONFIG.alias)}</b> y mostrás el comprobante.` : '';
    enviarMail({
      to: t.email,
      subject: 'Turno confirmado · Mathiu Barber',
      html: plantilla({
        titulo: 'Turno confirmado',
        texto: `${esc(nombreServicio)} · <b>${esc(formatoTurno(t.fecha_hora))}</b><br>${esc(CONFIG.direccion)}, ${esc(CONFIG.ciudad)}.${transf}`,
        boton: 'Ver o cambiar mi turno',
        url: `${baseUrl(req)}/turno/${t.token}`,
        extra: `Podés cancelar o modificar hasta ${CONFIG.limiteCambioHoras} horas antes.`,
      }),
    }).catch((e) => console.error('Mail de turno confirmado', e));
    return NextResponse.json({ ok: true });
  }

  if (accion === 'cancelar') {
    if (!['pendiente', 'confirmado'].includes(t.estado)) return err('Este turno ya no está activo.');
    if (t.estado === 'confirmado' && !admin && !puedeCambiar(t.fecha_hora)) {
      return err(`Solo se puede cancelar hasta ${CONFIG.limiteCambioHoras} horas antes del turno. Escribinos por Instagram.`);
    }
    await cerrarTurno(t.id, 'cancelado');
    if (admin && t.estado === 'confirmado') {
      enviarMail({
        to: t.email,
        subject: 'Tu turno fue cancelado · Mathiu Barber',
        html: plantilla({
          titulo: 'Turno cancelado',
          texto: `Lamentablemente tuvimos que cancelar tu turno de <b>${esc(nombreServicio)}</b> del <b>${esc(formatoTurno(t.fecha_hora))}</b>. Podés pedir uno nuevo desde la página.`,
          boton: 'Sacar otro turno',
          url: baseUrl(req),
        }),
      }).catch((e) => console.error('Mail de cancelación', e));
    }
    return NextResponse.json({ ok: true });
  }

  if (accion === 'modificar') {
    if (t.estado !== 'confirmado') return err('Confirmá el turno desde el correo antes de modificarlo.');
    if (!admin && !puedeCambiar(t.fecha_hora)) {
      return err(`Solo se puede modificar hasta ${CONFIG.limiteCambioHoras} horas antes del turno. Escribinos por Instagram.`);
    }
    const e = await validarHorario(fecha, hora);
    if (e) return err(e);
    try {
      await sql`update turnos set fecha_hora = ${aISO(fecha, hora)} where id = ${t.id}`;
    } catch (x) {
      if (x.code === '23505') return err('Ese horario ya está ocupado. Elegí otro.', 409);
      throw x;
    }
    return NextResponse.json({ ok: true });
  }

  return err('Acción inválida.');
}
