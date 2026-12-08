import { redirect } from 'next/navigation';
import Link from 'next/link';
import Header from '../components/Header';
import PuntosCard from '../components/PuntosCard';
import DatosCuenta from '../components/DatosCuenta';
import { walletGoogleListo } from '@/lib/wallet';
import { getUsuario, puntosDe } from '@/lib/auth';
import { sql } from '@/lib/db';
import { CONFIG } from '@/lib/config';
import { formatoTurno } from '@/lib/fechas';
import { vencerPendientes } from '@/lib/turnos';

export const dynamic = 'force-dynamic';

export default async function Cuenta() {
  const usuario = await getUsuario();
  if (!usuario) redirect('/login?next=/cuenta');
  await vencerPendientes();
  const puntos = await puntosDe(usuario.id);
  const turnos = await sql`
    select token, servicio, fecha_hora, estado from turnos
    where lower(email) = ${usuario.email} and estado in ('pendiente','confirmado') and fecha_hora > now() - interval '3 hours'
    order by fecha_hora limit 10`;
  const { descuento, gratis } = CONFIG.puntos;

  return (
    <>
      <Header usuario={usuario} />
      <main className="wrap pagina">
        <div className="cab">
          <h2>Mi cuenta</h2>
          <form action="/api/auth/logout" method="post"><button className="btn chico">Cerrar sesión</button></form>
        </div>
        <p className="suave">{usuario.email}</p>

        <div style={{ display: 'grid', gap: 32, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', marginTop: 24 }}>
          <div>
            <PuntosCard puntos={puntos} />
            <div className="card" style={{ marginTop: 16, maxWidth: 420 }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: 10 }}>Premios</h3>
              <div className="item" style={{ marginBottom: 8 }}>
                <span><b>10% de descuento</b><br /><span className="suave">En tu próximo servicio · {descuento} puntos</span></span>
                <span className={`estado ${puntos >= descuento ? 'confirmado' : ''}`}>{puntos >= descuento ? 'Desbloqueado' : 'Bloqueado'}</span>
              </div>
              <div className="item">
                <span><b>Corte gratis</b><br /><span className="suave">Un corte sin cargo · {gratis} puntos</span></span>
                <span className={`estado ${puntos >= gratis ? 'confirmado' : ''}`}>{puntos >= gratis ? 'Desbloqueado' : 'Bloqueado'}</span>
              </div>
              <p className="aviso">Escaneá el QR del mostrador en cada visita y se suma un punto.</p>
              {walletGoogleListo() && (
                <a href="/api/wallet/google" className="btn rojo" style={{ width: '100%', marginTop: 12 }}>Agregar a Google Wallet</a>
              )}
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: 12 }}>Mis turnos</h3>
            {turnos.length === 0 ? (
              <p className="suave">No tenés turnos pendientes. <Link href="/#turnos" style={{ color: 'var(--coral)' }}>Sacar turno</Link></p>
            ) : (
              <div className="lista">
                {turnos.map((t) => (
                  <Link key={t.token} href={`/turno/${t.token}`} className="item" style={{ textDecoration: 'none' }}>
                    <span><b>{CONFIG.servicios.find((s) => s.id === t.servicio)?.nombre}</b><br /><span className="suave">{formatoTurno(t.fecha_hora)}</span></span>
                    <span className={`estado ${t.estado}`}>{t.estado}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
        <h3 style={{ fontSize: '1.5rem', margin: '40px 0 14px' }}>Mi cuenta</h3>
        <DatosCuenta usuario={usuario} />
      </main>
    </>
  );
}
