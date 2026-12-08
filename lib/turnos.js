import { sql } from './db';
import { CONFIG } from './config';
import { aISO, diasDisponibles } from './fechas';
import { getHorario, getBloqueos } from './horarios';
import { sincronizarWallet } from './wallet';

export const soloDigitos = (t) => String(t || '').replace(/\D/g, '');
export const emailValido = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e || '');

// Los turnos que no se confirmaron a tiempo vencen y devuelven los puntos canjeados
export async function vencerPendientes() {
  const r = await sql`
    with e as (
      update turnos set estado = 'expirado'
      where estado = 'pendiente' and expira_en < now()
      returning id, user_id, puntos_usados
    )
    insert into puntos_mov (user_id, delta, motivo)
    select user_id, puntos_usados, 'devolución por turno vencido #' || id
    from e where puntos_usados > 0 and user_id is not null
    returning user_id`;
  for (const u of new Set(r.map((x) => x.user_id))) await sincronizarWallet(u);
}

// Cancela un turno activo y devuelve los puntos canjeados (una sola vez)
export async function cerrarTurno(id, estado = 'cancelado') {
  const r = await sql`
    update turnos set estado = ${estado}
    where id = ${id} and estado in ('pendiente','confirmado')
    returning user_id, puntos_usados`;
  const t = r[0];
  if (t && t.puntos_usados > 0 && t.user_id) {
    await sql`insert into puntos_mov (user_id, delta, motivo)
              values (${t.user_id}, ${t.puntos_usados}, ${'devolución por turno cancelado #' + id})`;
    await sincronizarWallet(t.user_id);
  }
}

function errorHorario(fecha, hora, h, bloqueos) {
  if (!diasDisponibles(h, bloqueos).includes(fecha)) return 'Ese día no está disponible.';
  if (!h.horas.includes(hora)) return 'Ese horario no existe.';
  if (bloqueos.some((b) => b.fecha === fecha && b.hora === hora)) return 'Ese horario no está disponible.';
  const t = new Date(aISO(fecha, hora)).getTime();
  if (t < Date.now() + CONFIG.anticipacionMinHoras * 3600 * 1000) return 'Ese horario ya pasó o es muy cercano.';
  return null;
}

// Devuelve un texto de error o null si el horario se puede pedir
export async function validarHorario(fecha, hora) {
  const [h, bloqueos] = await Promise.all([getHorario(), getBloqueos()]);
  return errorHorario(fecha, hora, h, bloqueos);
}

export async function horasLibres(fecha) {
  await vencerPendientes();
  const [h, bloqueos] = await Promise.all([getHorario(), getBloqueos()]);
  const ini = aISO(fecha, '00:00');
  const fin = aISO(fecha, '23:59');
  const ocupados = await sql`
    select fecha_hora from turnos
    where estado in ('pendiente','confirmado') and fecha_hora between ${ini} and ${fin}`;
  const set = new Set(ocupados.map((o) => new Date(o.fecha_hora).getTime()));
  return h.horas.map((hora) => ({
    hora,
    libre: !set.has(new Date(aISO(fecha, hora)).getTime()) && !errorHorario(fecha, hora, h, bloqueos),
  }));
}

// ¿Faltan al menos X horas para el turno?
export const puedeCambiar = (fechaHora) =>
  new Date(fechaHora).getTime() - Date.now() >= CONFIG.limiteCambioHoras * 3600 * 1000;
