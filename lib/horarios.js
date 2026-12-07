import { sql } from './db';
import { CONFIG } from './config';
import { hoyAR } from './fechas';

const porDefecto = () => ({
  diasAbiertos: CONFIG.diasAbiertos,
  horas: CONFIG.horas,
  diasAdelante: CONFIG.diasAdelante,
});

// Horario guardado por el barbero (si no hay, usa lib/config.js)
export async function getHorario() {
  try {
    const r = await sql`select valor from ajustes where clave = 'horario'`;
    const v = r[0]?.valor || {};
    const d = porDefecto();
    return {
      diasAbiertos: v.diasAbiertos ?? d.diasAbiertos,
      horas: v.horas ?? d.horas,
      diasAdelante: v.diasAdelante ?? d.diasAdelante,
    };
  } catch {
    return porDefecto();
  }
}

export async function getBloqueos(desde = hoyAR()) {
  try {
    return await sql`
      select id, to_char(fecha, 'YYYY-MM-DD') as fecha, hora, motivo
      from bloqueos where fecha >= ${desde}::date
      order by fecha, hora nulls first`;
  } catch {
    return [];
  }
}

// Precios de los servicios (los guardados por el barbero pisan los de lib/config.js)
export async function getPrecios() {
  const base = Object.fromEntries(CONFIG.servicios.map((s) => [s.id, s.precio ?? 0]));
  try {
    const r = await sql`select valor from ajustes where clave = 'precios'`;
    return { ...base, ...(r[0]?.valor || {}) };
  } catch {
    return base;
  }
}
