import { redirect } from 'next/navigation';
import Header from '../components/Header';
import AdminNav from '../components/AdminNav';
import AdminPanel from '../components/AdminPanel';
import { getUsuario } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function Admin() {
  const usuario = await getUsuario();
  if (usuario?.role !== 'admin') redirect('/');

  return (
    <>
      <Header usuario={usuario} />
      <main className="wrap pagina">
        <h2 style={{ marginBottom: 16 }}>Panel del barbero</h2>
        <AdminNav activo="puntos" />
        <h3 style={{ fontSize: '1.5rem', margin: '0 0 8px' }}>Sumar puntos</h3>
        <p className="suave">Buscá al cliente por nombre, apellido, teléfono o correo (tiene que tener cuenta) y sumá los puntos de su tarjeta física.</p>
        <AdminPanel />
      </main>
    </>
  );
}
