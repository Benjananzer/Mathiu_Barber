import Header from '../components/Header';
import RecuperarForm from '../components/RecuperarForm';
import { getUsuario } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function Recuperar() {
  const usuario = await getUsuario();
  return (
    <>
      <Header usuario={usuario} />
      <main className="wrap pagina angosto">
        <h2>Olvidé mi contraseña</h2>
        <p className="suave">Ingresá el correo de tu cuenta y te mandamos un link para elegir una nueva.</p>
        <RecuperarForm />
      </main>
    </>
  );
}
