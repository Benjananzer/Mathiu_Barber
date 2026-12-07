import Header from '../components/Header';
import LoginForm from '../components/LoginForm';
import { getUsuario, rutaSegura } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function Login({ searchParams }) {
  const next = rutaSegura(searchParams?.next);
  const usuario = await getUsuario();
  if (usuario) redirect(next);
  return (
    <>
      <Header usuario={null} />
      <main className="wrap pagina angosto">
        <h2 style={{ marginBottom: 16 }}>Tu cuenta</h2>
        <LoginForm next={next} modoInicial={searchParams?.modo === 'registro' ? 'registro' : 'login'} />
      </main>
    </>
  );
}
