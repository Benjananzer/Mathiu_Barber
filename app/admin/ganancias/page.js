import { redirect } from 'next/navigation';
import Link from 'next/link';
import Header from '../../components/Header';
import AdminNav from '../../components/AdminNav';
import { getUsuario } from '@/lib/auth';
import { sql } from '@/lib/db';
import { aISO, hoyAR, sumarDias, fechaLarga } from '@/lib/fechas';
import { pesos } from '@/lib/format';

export const dynamic = 'force-dynamic';

const esFecha = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || '');

function calcularRango(sp) {
  const hoy = hoyAR();
  const modo = ['mes', 'anio', 'rango'].includes(sp.modo) ? sp.modo : 'mes';
  if (modo === 'mes') {
    const m = /^\d{4}-(0[1-9]|1[0-2])$/.test(sp.mes || '') ? sp.mes : hoy.slice(0, 7);
    const [y, mm] = m.split('-').map(Number);
    const ult = new Date(Date.UTC(y, mm, 0)).getUTCDate();
    return { modo, mes: m, desde: `${m}-01`, hasta: `${m}-${String(ult).padStart(2, '0')}` };
  }
  if (modo === 'anio') {
    const y = /^\d{4}$/.test(sp.anio || '') ? sp.anio : hoy.slice(0, 4);
    return { modo, anio: y, desde: `${y}-01-01`, hasta: `${y}-12-31` };
  }
  let desde = esFecha(sp.desde) ? sp.desde : sumarDias(hoy, -6);
  let hasta = esFecha(sp.hasta) ? sp.hasta : hoy;
  if (desde > hasta) [desde, hasta] = [hasta, desde];
  return { modo, desde, hasta };
}

const nombreMes = (ym) => {
  const t = new Date(`${ym}-01T12:00:00Z`).toLocaleDateString('es-AR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export default async function Ganancias({ searchParams }) {
  const usuario = await getUsuario();
  if (usuario?.role !== 'admin') redirect('/');

  const sp = searchParams || {};
  const r = calcularRango(sp);

  // Cuentan los turnos confirmados que ya pasaron
  const dias = await sql`
    select to_char((fecha_hora at time zone 'America/Argentina/Buenos_Aires')::date, 'YYYY-MM-DD') as dia,
           count(*)::int as n,
           coalesce(sum(precio_final), 0)::int as total,
           count(*) filter (where canje = 'gratis')::int as gratis,
           count(*) filter (where canje = 'descuento')::int as con_desc,
           coalesce(sum(precio_base - precio_final), 0)::int as descontado
    from turnos
    where estado = 'confirmado' and fecha_hora < now()
      and fecha_hora >= ${aISO(r.desde, '00:00')} and fecha_hora < ${aISO(sumarDias(r.hasta, 1), '00:00')}
    group by 1 order by 1`;

  const sum = (k) => dias.reduce((a, x) => a + x[k], 0);
  const total = sum('total');
  const n = sum('n');
  const gratis = sum('gratis');
  const conDesc = sum('con_desc');
  const comunes = n - gratis - conDesc;

  // En la vista anual se agrupa por mes
  let filas = dias.map((x) => ({ clave: x.dia, titulo: fechaLarga(x.dia), ...x }));
  if (r.modo === 'anio') {
    const m = {};
    for (const x of dias) {
      const k = x.dia.slice(0, 7);
      m[k] ||= { clave: k, titulo: nombreMes(k), n: 0, total: 0, gratis: 0, con_desc: 0 };
      m[k].n += x.n; m[k].total += x.total; m[k].gratis += x.gratis; m[k].con_desc += x.con_desc;
    }
    filas = Object.values(m);
  }

  const periodo = r.modo === 'mes' ? nombreMes(r.mes) : r.modo === 'anio' ? `Año ${r.anio}` : `${fechaLarga(r.desde)} al ${fechaLarga(r.hasta)}`;
  const hoy = hoyAR();

  return (
    <>
      <Header usuario={usuario} />
      <main className="wrap pagina">
        <h2 style={{ marginBottom: 16 }}>Ganancias</h2>
        <AdminNav activo="ganancias" />

        <div className="fila" style={{ marginBottom: 14 }}>
          <Link href="/admin/ganancias?modo=mes" className={`chip ${r.modo === 'mes' ? 'on' : ''}`}>Por mes</Link>
          <Link href="/admin/ganancias?modo=anio" className={`chip ${r.modo === 'anio' ? 'on' : ''}`}>Por año</Link>
          <Link href="/admin/ganancias?modo=rango" className={`chip ${r.modo === 'rango' ? 'on' : ''}`}>Elegir días</Link>
        </div>

        <form method="get" action="/admin/ganancias" className="fila" style={{ alignItems: 'flex-end', marginBottom: 26 }}>
          <input type="hidden" name="modo" value={r.modo} />
          {r.modo === 'mes' && <label className="campo">Mes<input type="month" name="mes" defaultValue={r.mes} max={hoy.slice(0, 7)} style={{ width: 190 }} /></label>}
          {r.modo === 'anio' && <label className="campo">Año<input type="number" name="anio" defaultValue={r.anio} min="2020" max={hoy.slice(0, 4)} style={{ width: 130 }} /></label>}
          {r.modo === 'rango' && (<>
            <label className="campo">Desde<input type="date" name="desde" defaultValue={r.desde} max={hoy} style={{ width: 190 }} /></label>
            <label className="campo">Hasta<input type="date" name="hasta" defaultValue={r.hasta} max={hoy} style={{ width: 190 }} /></label>
          </>)}
          <button className="btn rojo">Ver ganancias</button>
        </form>

        <h3 style={{ fontSize: '1.3rem', marginBottom: 12 }}>{periodo}</h3>
        <div className="stats">
          <div className="stat"><span className="suave">Ganancia total</span><b>{pesos(total)}</b></div>
          <div className="stat"><span className="suave">Turnos realizados</span><b>{n}</b></div>
          <div className="stat"><span className="suave">Precio común</span><b>{comunes}</b></div>
          <div className="stat"><span className="suave">Con 10% off</span><b>{conDesc}</b></div>
          <div className="stat"><span className="suave">Gratis</span><b>{gratis}</b></div>
          <div className="stat"><span className="suave">Descontado por puntos</span><b>{pesos(sum('descontado'))}</b></div>
        </div>

        <h3 style={{ fontSize: '1.3rem', margin: '30px 0 12px' }}>{r.modo === 'anio' ? 'Detalle por mes' : 'Detalle por día'}</h3>
        {filas.length === 0 && <p className="suave">No hay turnos realizados en este período.</p>}
        <div className="lista">
          {filas.map((x) => (
            <div className="item" key={x.clave}>
              <span>
                <b>{x.titulo}</b><br />
                <span className="suave">{x.n} {x.n === 1 ? 'turno' : 'turnos'}{x.gratis ? ` · ${x.gratis} gratis` : ''}{x.con_desc ? ` · ${x.con_desc} con descuento` : ''}</span>
              </span>
              <b style={{ fontSize: '1.2rem' }}>{pesos(x.total)}</b>
            </div>
          ))}
        </div>
        <p className="aviso">Cuentan los turnos confirmados cuya fecha ya pasó, con el precio que tenían al pedirse (los cambios de precios no afectan lo anterior).</p>
      </main>
    </>
  );
}
