import { redirect } from 'next/navigation';
import Link from 'next/link';
import Header from '../components/Header';
import AdminNav from '../components/AdminNav';
import AdminPanel from '../components/AdminPanel';
import ProbarMail from '../components/ProbarMail';
import { getUsuario } from '@/lib/auth';
import { sql } from '@/lib/db';
import { CONFIG } from '@/lib/config';
import { aISO, hoyAR, sumarDias, partesAR, fechaLarga } from '@/lib/fechas';
import { vencerPendientes } from '@/lib/turnos';
import { walletGoogleListo } from '@/lib/wallet';
import { pesos } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function Admin() {
  const usuario = await getUsuario();
  if (usuario?.role !== 'admin') redirect('/');
  await vencerPendientes();

  const hoy = hoyAR();
  const inicioMes = `${hoy.slice(0, 7)}-01`;
  const [hoyN, pendN, mesG, cli, prox] = await Promise.all([
    sql`select count(*)::int as n from turnos where estado = 'confirmado'
        and fecha_hora >= ${aISO(hoy, '00:00')} and fecha_hora < ${aISO(sumarDias(hoy, 1), '00:00')}`,
    sql`select count(*)::int as n from turnos where estado = 'pendiente' and expira_en > now()`,
    sql`select coalesce(sum(precio_final), 0)::int as t from turnos
        where estado = 'confirmado' and fecha_hora < now() and fecha_hora >= ${aISO(inicioMes, '00:00')}`,
    sql`select count(*)::int as n from users`,
    sql`select token, nombre, apellido, servicio, fecha_hora, canje from turnos
        where estado = 'confirmado' and fecha_hora > now() order by fecha_hora limit 6`,
  ]);

  return (
    <>
      <Header usuario={usuario} />
      <main className="wrap pagina">
        <h2 style={{ marginBottom: 6 }}>Hola{usuario.nombre ? `, ${usuario.nombre}` : ''}</h2>
        <p className="suave" style={{ margin: '0 0 22px' }}>Panel del barbero · {fechaLarga(hoy)}</p>
        <AdminNav activo="inicio" />

        <div className="stats" style={{ marginBottom: 28 }}>
          <div className="stat"><span className="suave">Turnos de hoy</span><b>{hoyN[0].n}</b></div>
          <div className="stat"><span className="suave">Por confirmar</span><b>{pendN[0].n}</b></div>
          <div className="stat"><span className="suave">Ganado este mes</span><b>{pesos(mesG[0].t)}</b></div>
          <div className="stat"><span className="suave">Clientes con cuenta</span><b>{cli[0].n}</b></div>
        </div>

        <ProbarMail />
        <div className="fila" style={{ marginBottom: 28 }}>
          <span className={`estado ${walletGoogleListo() ? 'confirmado' : ''}`}>Google Wallet: {walletGoogleListo() ? 'activo' : 'sin configurar'}</span>
          <span className={`estado ${process.env.BLOB_READ_WRITE_TOKEN ? 'confirmado' : ''}`}>Fotos y videos: {process.env.BLOB_READ_WRITE_TOKEN ? 'activo' : 'sin configurar'}</span>
        </div>

        <div className="admin-2col">
          <section className="card" id="puntos">
            <h3 className="card-t">Sumar puntos</h3>
            <p className="suave" style={{ marginTop: 0 }}>Buscá al cliente por nombre, apellido, teléfono o correo y sumá los puntos de su tarjeta física.</p>
            <AdminPanel />
          </section>

          <section className="card">
            <div className="cab" style={{ marginBottom: 12 }}>
              <h3 className="card-t" style={{ margin: 0 }}>Próximos turnos</h3>
              <Link href="/admin/turnos" className="btn chico">Ver semana</Link>
            </div>
            {prox.length === 0 && <p className="suave">No hay turnos confirmados próximos.</p>}
            <div className="lista">
              {prox.map((t) => {
                const p = partesAR(t.fecha_hora);
                return (
                  <Link key={t.token} href={`/turno/${t.token}`} className="item" style={{ textDecoration: 'none' }}>
                    <span>
                      <b>{t.nombre} {t.apellido}</b><br />
                      <span className="suave">{fechaLarga(p.fecha)} · {p.hora} hs · {CONFIG.servicios.find((s) => s.id === t.servicio)?.nombre}</span>
                    </span>
                    {t.canje === 'gratis' && <span className="etq gratis">GRATIS</span>}
                    {t.canje === 'descuento' && <span className="etq desc">10% OFF</span>}
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
