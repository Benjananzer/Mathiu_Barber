// Argentina es UTC-3 todo el año (sin horario de verano).
import { CONFIG } from './config';

const OFFSET = '-03:00';
const TZ = 'America/Argentina/Buenos_Aires';

export const aISO = (fecha, hora) => `${fecha}T${hora}:00${OFFSET}`;

export function hoyAR() {
  return new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
}

export function sumarDias(fecha, n) {
  const d = new Date(fecha + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const diaSemana = (fecha) => new Date(fecha + 'T12:00:00Z').getUTCDay();

export function diasDisponibles(h = CONFIG, bloqueos = []) {
  const hoy = hoyAR();
  const abiertos = h.diasAbiertos ?? CONFIG.diasAbiertos;
  const adelante = h.diasAdelante ?? CONFIG.diasAdelante;
  const cerrados = new Set(bloqueos.filter((b) => !b.hora).map((b) => b.fecha));
  const out = [];
  for (let i = 0; i <= adelante; i++) {
    const d = sumarDias(hoy, i);
    if (abiertos.includes(diaSemana(d)) && !cerrados.has(d)) out.push(d);
  }
  return out;
}

export function etiquetaDia(fecha) {
  const d = new Date(fecha + 'T12:00:00Z');
  return {
    corto: d.toLocaleDateString('es-AR', { weekday: 'short', timeZone: 'UTC' }).replace('.', ''),
    num: d.getUTCDate(),
  };
}

export function fechaLarga(fecha) {
  const t = new Date(fecha + 'T12:00:00Z').toLocaleDateString('es-AR', {
    weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC',
  });
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function formatoTurno(fechaHora) {
  const d = new Date(fechaHora);
  const dia = d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ });
  const hora = d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ });
  return `${dia.charAt(0).toUpperCase() + dia.slice(1)} · ${hora} hs`;
}

// { fecha: 'YYYY-MM-DD', hora: 'HH:MM' } en hora argentina
export function partesAR(fechaHora) {
  const d = new Date(new Date(fechaHora).getTime() - 3 * 3600 * 1000).toISOString();
  return { fecha: d.slice(0, 10), hora: d.slice(11, 16) };
}
