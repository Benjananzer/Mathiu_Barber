import { redirect } from 'next/navigation';
import Header from '../../components/Header';
import AdminNav from '../../components/AdminNav';
import HorariosPanel from '../../components/HorariosPanel';
import { getUsuario } from '@/lib/auth';
import { getHorario, getBloqueos, getPrecios } from '@/lib/horarios';
import { hoyAR } from '@/lib/fechas';

export const dynamic = 'force-dynamic';

export default async function Horarios() {
  const usuario = await getUsuario();
  if (usuario?.role !== 'admin') redirect('/');
  const [horario, bloqueos, precios] = await Promise.all([getHorario(), getBloqueos(), getPrecios()]);

  return (
    <>
      <Header usuario={usuario} />
      <main className="wrap pagina">
        <h2 style={{ marginBottom: 16 }}>Horarios y precios</h2>
        <AdminNav activo="horarios" />
        <HorariosPanel inicial={horario} bloqueosIniciales={bloqueos} preciosIniciales={precios} hoy={hoyAR()} />
      </main>
    </>
  );
}
