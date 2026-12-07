import Header from '../../components/Header';
import TurnoActions from '../../components/TurnoActions';
import { getUsuario } from '@/lib/auth';
import { sql } from '@/lib/db';
import { CONFIG } from '@/lib/config';
import { diasDisponibles, formatoTurno } from '@/lib/fechas';
import { getHorario, getBloqueos } from '@/lib/horarios';
import { puedeCambiar, vencerPendientes } from '@/lib/turnos';
import { pesos } from '@/lib/format';

export const dynamic = 'force-dynamic';

const TEXTOS = {
  pendiente: ['Falta confirmar', 'Tocá “Confirmar turno” para reservar el horario.'],
  confirmado: ['Turno confirmado', 'Te esperamos.'],
  cancelado: ['Turno cancelado', 'Podés pedir uno nuevo cuando quieras.'],
  expirado: ['Este turno venció', 'No se confirmó a tiempo y el horario se liberó. Pedí uno nuevo.'],
};

export default async function TurnoPage({ params }) {
  const usuario = await getUsuario();
  await vencerPendientes();
  const r = await sql`select * from turnos where token = ${params.token}`;
  const t = r[0];

  if (!t) {
    return (<><Header usuario={usuario} /><main className="wrap pagina angosto"><h2>Turno no encontrado</h2>
      <p className="suave">Revisá que el link sea el del correo.</p></main></>);
  }
  const [h, bl] = await Promise.all([getHorario(), getBloqueos()]);
  const [titulo, sub] = TEXTOS[t.estado];
  const servicio = CONFIG.servicios.find((s) => s.id === t.servicio)?.nombre;
  const pago = CONFIG.pagos.find((p) => p.id === t.pago)?.nombre;

  return (
    <>
      <Header usuario={usuario} />
      <main className="wrap pagina angosto">
        <h2>{titulo}</h2>
        <p className="suave">{sub}</p>
        <div className="card" style={{ margin: '20px 0' }}>
          <dl className="resumen" style={{ all: 'unset' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '6px 16px' }}>
              <span className="suave">Cliente</span><b style={{ textAlign: 'right' }}>{t.nombre} {t.apellido}</b>
              <span className="suave">Servicio</span><b style={{ textAlign: 'right' }}>{servicio}</b>
              <span className="suave">Cuándo</span><b style={{ textAlign: 'right' }}>{formatoTurno(t.fecha_hora)}</b>
              <span className="suave">Pago</span><b style={{ textAlign: 'right' }}>{pago}</b>
              {t.precio_final != null && (<>
                <span className="suave">Precio</span>
                <b style={{ textAlign: 'right' }}>
                  {t.canje === 'gratis' ? 'Gratis (canje de puntos)' : pesos(t.precio_final)}
                  {t.canje === 'descuento' ? ' · 10% off' : ''}
                </b>
              </>)}
              <span className="suave">Dónde</span><b style={{ textAlign: 'right' }}>{CONFIG.direccion}, {CONFIG.ciudad}</b>
            </div>
          </dl>
          {t.pago === 'transferencia' && t.estado === 'confirmado' && (
            <p className="aviso">Alias para la transferencia: <b>{CONFIG.alias}</b>. Mostrá el comprobante en el local.</p>
          )}
        </div>
        <TurnoActions token={t.token} estado={t.estado} cambiable={puedeCambiar(t.fecha_hora) || usuario?.role === 'admin'} dias={diasDisponibles(h, bl)} />
      </main>
    </>
  );
}
