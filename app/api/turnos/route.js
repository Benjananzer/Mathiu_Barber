import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { CONFIG } from '@/lib/config';
import { aISO, formatoTurno } from '@/lib/fechas';
import { tokenAleatorio, baseUrl, getUsuario, puntosDe } from '@/lib/auth';
import { emailValido, soloDigitos, validarHorario, vencerPendientes, cerrarTurno } from '@/lib/turnos';
import { getPrecios } from '@/lib/horarios';
import { pesos, precioFinal } from '@/lib/format';
import { enviarMail, plantilla, esc } from '@/lib/mail';
import { sincronizarWallet } from '@/lib/wallet';

const err = (msg, status = 400) => NextResponse.json({ error: msg }, { status });

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const usuario = await getUsuario();

  // Con sesión iniciada se usan los datos de la cuenta; solo se toma del formulario lo que falte
  const nombre = String(usuario?.nombre || b.nombre || '').trim().slice(0, 60);
  const apellido = String(usuario?.apellido || b.apellido || '').trim().slice(0, 60);
  const telefono = soloDigitos(usuario?.telefono || b.telefono);
  const email = String(usuario ? usuario.email : b.email || '').trim().toLowerCase();
  const servicio = CONFIG.servicios.find((s) => s.id === b.servicio);
  const pago = CONFIG.pagos.find((p) => p.id === b.pago);

  if (!nombre || !apellido) return err('Completá nombre y apellido.');
  if (telefono.length < 8 || telefono.length > 15) return err('Ingresá un teléfono válido.');
  if (!emailValido(email)) return err('Ingresá un correo válido.');
  if (!servicio || !pago) return err('Elegí servicio y forma de pago.');
  const errHorario = await validarHorario(b.fecha, b.hora);
  if (errHorario) return err(errHorario);

  await vencerPendientes();

  // Canje de puntos (solo con sesión iniciada)
  const canje = ['descuento', 'gratis'].includes(b.canje) ? b.canje : 'ninguno';
  const costo = canje === 'gratis' ? CONFIG.puntos.gratis : canje === 'descuento' ? CONFIG.puntos.descuento : 0;
  if (canje !== 'ninguno') {
    if (!usuario) return err('Iniciá sesión para canjear puntos.', 401);
    if (canje === 'gratis' && !CONFIG.puntos.gratisServicios.includes(servicio.id)) {
      return err('El corte gratis aplica solo a Corte o Corte niño.');
    }
    if ((await puntosDe(usuario.id)) < costo) return err('No tenés puntos suficientes para ese canje.');
  }

  const precios = await getPrecios();
  const base = precios[servicio.id] ?? 0;
  const final = precioFinal(base, canje);

  // Anti-abuso: límite de turnos activos por correo o teléfono
  const activos = await sql`
    select count(*)::int as n from turnos
    where estado in ('pendiente','confirmado') and fecha_hora > now()
      and (lower(email) = ${email} or telefono = ${telefono})`;
  if (activos[0].n >= CONFIG.maxTurnosActivos) {
    return err(`Ya tenés ${CONFIG.maxTurnosActivos} turnos activos. Cancelá uno o esperá a que pase para pedir otro.`, 429);
  }

  const token = tokenAleatorio(24);
  const fechaHora = aISO(b.fecha, b.hora);
  let id;
  try {
    const r = await sql`
      insert into turnos (token, user_id, nombre, apellido, telefono, email, servicio, pago, fecha_hora, expira_en,
                          precio_base, precio_final, canje, puntos_usados)
      values (${token}, ${usuario?.id ?? null}, ${nombre}, ${apellido}, ${telefono}, ${email}, ${servicio.id}, ${pago.id}, ${fechaHora},
              now() + ${CONFIG.vencePendienteMin + ' minutes'}::interval,
              ${base}, ${final}, ${canje}, ${costo})
      returning id`;
    id = r[0].id;
  } catch (e) {
    if (e.code === '23505') return err('Ese horario recién se ocupó. Elegí otro.', 409);
    throw e;
  }

  // Se descuentan los puntos al pedir el turno; si no se confirma o se cancela, se devuelven
  if (costo > 0) {
    await sql`insert into puntos_mov (user_id, delta, motivo) values (${usuario.id}, ${-costo}, ${'canje en turno #' + id})`;
    await sincronizarWallet(usuario.id);
    if ((await puntosDe(usuario.id)) < 0) {
      await cerrarTurno(id, 'cancelado');
      return err('No tenés puntos suficientes para ese canje.');
    }
  }

  if (usuario) {
    await sql`update users set nombre = coalesce(nombre, ${nombre}), apellido = coalesce(apellido, ${apellido}),
              telefono = coalesce(telefono, ${telefono}) where id = ${usuario.id}`;
  }

  const lineaPrecio = canje === 'gratis' ? 'Gratis (canje de puntos)' : canje === 'descuento' ? `${pesos(final)} (10% de descuento por puntos)` : pesos(final);
  try {
    await enviarMail({
      to: email,
      subject: 'Confirmá tu turno en Mathiu Barber',
      html: plantilla({
        titulo: 'Confirmá tu turno',
        texto: `Hola ${esc(nombre)}, pediste turno para <b>${esc(servicio.nombre)}</b> el <b>${esc(formatoTurno(fechaHora))}</b>.<br>
                Precio: <b>${esc(lineaPrecio)}</b>.<br>
                El turno <b>no queda reservado</b> hasta que lo confirmes. Tenés ${CONFIG.vencePendienteMin} minutos.`,
        boton: 'Confirmar turno',
        url: `${baseUrl(req)}/turno/${token}`,
        extra: `Podés cancelar o modificar el turno hasta ${CONFIG.limiteCambioHoras} horas antes, desde el mismo link.${costo ? ' Los puntos canjeados se devuelven si el turno no se confirma o se cancela.' : ''}`,
      }),
    });
  } catch (e) {
    console.error('Error enviando mail de turno', e);
    await cerrarTurno(id, 'cancelado');
    return err('No pudimos enviar el correo de confirmación. Revisá el correo e intentá de nuevo.', 500);
  }

  return NextResponse.json({ ok: true, minutos: CONFIG.vencePendienteMin, puntosUsados: costo });
}
