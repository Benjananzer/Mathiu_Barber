import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import QRCode from 'qrcode';
import Header from '../../components/Header';
import { getUsuario } from '@/lib/auth';
import { CONFIG } from '@/lib/config';

export const dynamic = 'force-dynamic';

export default async function AdminQr() {
  const usuario = await getUsuario();
  if (usuario?.role !== 'admin') redirect('/');
  const base = process.env.APP_URL || `https://${headers().get('host')}`;
  const url = `${base}/qr?k=${process.env.QR_SECRET || ''}`;
  const svg = await QRCode.toString(url, { type: 'svg', margin: 0, color: { dark: '#000000', light: '#f2f0eb' } });

  return (
    <>
      <Header usuario={usuario} />
      <main className="wrap pagina">
        <p className="suave noimprimir">Imprimí esta página (Ctrl + P) y dejala en el mostrador. No compartas este QR por redes: cualquiera que lo vea podría sumar puntos.</p>
        <div className="afiche">
          <h3 style={{ fontSize: '1.4rem' }}>{CONFIG.nombre} · Programa de fidelidad</h3>
          <h2>Sumá un punto en cada visita</h2>
          <div className="qr" dangerouslySetInnerHTML={{ __html: svg }} />
          <p className="suave">Abrí la cámara de tu celular y escaneá.</p>
          <div className="premios">
            <div>{CONFIG.puntos.descuento} puntos<br />10% off</div>
            <div>{CONFIG.puntos.gratis} puntos<br />Corte gratis</div>
          </div>
          <p className="suave" style={{ marginTop: 16, fontSize: '.85rem' }}>@{CONFIG.instagram} · {CONFIG.direccion}, {CONFIG.ciudad}</p>
        </div>
      </main>
    </>
  );
}
