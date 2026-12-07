import { redirect } from 'next/navigation';
import Link from 'next/link';
import Header from '../../components/Header';
import AdminNav from '../../components/AdminNav';
import { getUsuario } from '@/lib/auth';
import { sql } from '@/lib/db';
import { CONFIG } from '@/lib/config';
import { aISO, hoyAR, sumarDias, diaSemana, fechaLarga, partesAR } from '@/lib/fechas';
import { vencerPendientes } from '@/lib/turnos';
import { pesos } from '@/lib/format';

export const dynamic = 'force-dynamic';

const lunesDe = (f) => sumarDias(f, -((diaSemana(f) + 6) % 7));

function Etiqueta({ t }) {
  if (t.canje === 'gratis') return <span className="etq gratis">GRATIS · canje de puntos</span>;
  if (t.canje === 'descuento') return <span className="etq desc">10% OFF · {pesos(t.precio_final)} <s>{pesos(t.precio_base)}</s></span>;
  if (t.precio_final == null) return <span className="etq comun">Precio común</span>;
  return <span className="etq comun">Precio común · {pesos(t.precio_final)}</span>;
}

export default async function TurnosSemana({ searchParams }) {
  const usuario = await getUsuario();
  if (usuario?.role !== 'admin') redirect('/');
  await vencerPendientes();

  const ref = /^\d{4}-\d{2}-\d{2}$/.test(searchParams?.semana || '') ? searchParams.semana : hoyAR();
  const lunes = lunesDe(ref);
  const dias = Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i));

  const rows = await sql`
    select token, nombre, apellido, telefono, servicio, fecha_hora, estado, canje, precio_base, precio_final
    from turnos
    where estado in ('pendiente','confirmado')
      and fecha_hora >= ${aISO(lunes, '00:00')} and fecha_hora < ${aISO(sumarDias(lunes, 7), '00:00')}
    order by fecha_hora`;

  const porDia = {};
  for (const t of rows) (porDia[partesAR(t.fecha_hora).fecha] ||= []).push(t);
  const confirmados = rows.filter((t) => t.estado === 'confirmado');
  const esperado = confirmados.reduce((a, t) => a + (t.precio_final || 0), 0);
  const hoy = hoyAR();

  return (
    <>
      <Header usuario={usuario} />
      <main className="wrap pagina">
        <h2 style={{ marginBottom: 16 }}>Turnos de la semana</h2>
        <AdminNav activo="turnos" />

        <div className="cab">
          <div>
            <b>{fechaLarga(lunes)}</b> al <b>{fechaLarga(sumarDias(lunes, 6))}</b>
            <div className="suave">{confirmados.length} confirmados · {pesos(esperado)} a cobrar (confirmados)</div>
          </div>
          <div className="fila">
            <Link className="btn chico" href={`/admin/turnos?semana=${sumarDias(lunes, -7)}`}>← Semana anterior</Link>
            <Link className="btn chico" href="/admin/turnos">Esta semana</Link>
            <Link className="btn chico" href={`/admin/turnos?semana=${sumarDias(lunes, 7)}`}>Semana siguiente →</Link>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 22 }}>
          {dias.map((f) => (
            <section key={f}>
              <h3 style={{ fontSize: '1.3rem', marginBottom: 10, color: f === hoy ? 'var(--coral)' : undefined }}>
                {fechaLarga(f)}{f === hoy ? ' · hoy' : ''}
              </h3>
              {!porDia[f] ? (
                <p className="suave" style={{ margin: 0 }}>{CONFIG.diasAbiertos.includes(diaSemana(f)) ? 'Sin turnos.' : 'Día sin atención.'}</p>
              ) : (
                <div className="lista">
                  {porDia[f].map((t) => (
                    <Link key={t.token} href={`/turno/${t.token}`} className="item" style={{ textDecoration: 'none' }}>
                      <span>
                        <b>{partesAR(t.fecha_hora).hora} hs · {t.nombre} {t.apellido}</b><br />
                        <span className="suave">{CONFIG.servicios.find((s) => s.id === t.servicio)?.nombre} · {t.telefono}</span>
                      </span>
                      <span className="fila" style={{ alignItems: 'center' }}>
                        <Etiqueta t={t} />
                        <span className={`estado ${t.estado}`}>{t.estado}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
