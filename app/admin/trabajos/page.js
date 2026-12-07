import { redirect } from 'next/navigation';
import Header from '../../components/Header';
import AdminNav from '../../components/AdminNav';
import TrabajosAdmin from '../../components/TrabajosAdmin';
import { getUsuario } from '@/lib/auth';
import { getTrabajos } from '@/lib/trabajos';

export const dynamic = 'force-dynamic';

export default async function AdminTrabajos() {
  const usuario = await getUsuario();
  if (usuario?.role !== 'admin') redirect('/');
  const trabajos = await getTrabajos();
  return (
    <>
      <Header usuario={usuario} />
      <main className="wrap pagina">
        <h2 style={{ marginBottom: 16 }}>Fotos y videos</h2>
        <AdminNav activo="trabajos" />
        <TrabajosAdmin iniciales={trabajos} blobListo={!!process.env.BLOB_READ_WRITE_TOKEN} />
      </main>
    </>
  );
}
