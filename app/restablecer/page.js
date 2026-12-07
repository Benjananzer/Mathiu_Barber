import Link from 'next/link';
import Header from '../components/Header';
import RestablecerForm from '../components/RestablecerForm';
import { getUsuario } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function Restablecer({ searchParams }) {
  const usuario = await getUsuario();
  const token = searchParams?.token || '';
  return (
    <>
      <Header usuario={usuario} />
      <main className="wrap pagina angosto">
        <h2>Contraseña nueva</h2>
        {token ? <RestablecerForm token={token} /> : (
          <p className="suave">El link no es válido. <Link href="/recuperar" style={{ color: 'var(--coral)' }}>Pedí uno nuevo</Link>.</p>
        )}
      </main>
    </>
  );
}
