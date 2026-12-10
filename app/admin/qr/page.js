import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import QRCode from 'qrcode';
import Header from '../../components/Header';
import AdminNav from '../../components/AdminNav';
import QrAfiche from '../../components/QrAfiche';
import { getUsuario, urlPublica } from '@/lib/auth';
import { CONFIG } from '@/lib/config';

export const dynamic = 'force-dynamic';

export default async function AdminQr() {
  const usuario = await getUsuario();
  if (usuario?.role !== 'admin') redirect('/');
  const base = urlPublica(headers());
  const url = `${base}/qr?k=${process.env.QR_SECRET || ''}`;
  const svg = await QRCode.toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#000000', light: '#f2f0eb' } });

  return (
    <>
      <Header usuario={usuario} />
      <main className="wrap pagina">
        <h2 style={{ marginBottom: 16 }} className="noimprimir">QR del mostrador</h2>
        <AdminNav activo="qr" />
        {!process.env.QR_SECRET && <p className="error">Falta la variable QR_SECRET en Vercel: sin ella el QR no suma puntos.</p>}
        <QrAfiche svg={svg} url={url} nombre={CONFIG.nombre} instagram={CONFIG.instagram}
          direccion={`${CONFIG.direccion}, ${CONFIG.ciudad}`} descuento={CONFIG.puntos.descuento} gratis={CONFIG.puntos.gratis} />
      </main>
    </>
  );
}
