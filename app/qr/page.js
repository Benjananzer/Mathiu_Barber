import { redirect } from 'next/navigation';
import Link from 'next/link';
import Header from '../components/Header';
import PuntosCard from '../components/PuntosCard';
import { getUsuario, puntosDe } from '@/lib/auth';
import { sql } from '@/lib/db';
import { CONFIG } from '@/lib/config';
import { sincronizarWallet } from '@/lib/wallet';

export const dynamic = 'force-dynamic';

export default async function Qr({ searchParams }) {
  const k = searchParams?.k || '';
  const usuario = await getUsuario();
  if (!usuario) redirect(`/login?next=${encodeURIComponent('/qr?k=' + k)}`);

  let titulo, detalle, ok = false;
  if (!process.env.QR_SECRET || k !== process.env.QR_SECRET) {
    titulo = 'QR inválido';
    detalle = 'Escaneá el QR que está en el mostrador.';
  } else {
    const h = CONFIG.puntos.horasEntreEscaneos;
    const reciente = await sql`
      select 1 from puntos_mov
      where user_id = ${usuario.id} and motivo = 'qr' and created_at > now() - ${h + ' hours'}::interval limit 1`;
    if (reciente[0]) {
      titulo = 'Ya sumaste tu punto';
      detalle = `Podés sumar un punto por visita (uno cada ${h} horas).`;
    } else {
      await sql`insert into puntos_mov (user_id, delta, motivo) values (${usuario.id}, 1, 'qr')`;
      await sincronizarWallet(usuario.id);
      titulo = '¡Punto sumado!';
      detalle = 'Gracias por venir.';
      ok = true;
    }
  }
  const puntos = await puntosDe(usuario.id);

  return (
    <>
      <Header usuario={usuario} />
      <main className="wrap pagina">
        <h2 className={ok ? 'ok' : ''}>{titulo}</h2>
        <p className="suave">{detalle}</p>
        <PuntosCard puntos={puntos} />
        <p style={{ marginTop: 20 }}><Link href="/cuenta" className="btn">Ir a mi cuenta</Link></p>
      </main>
    </>
  );
}
