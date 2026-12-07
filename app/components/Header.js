import Link from 'next/link';
import { CONFIG } from '@/lib/config';

export default function Header({ usuario }) {
  return (
    <header className="top">
      <div className="wrap">
        <Link href="/" className="marca">
          <img src="/logo.svg" alt="" /> {CONFIG.nombre}
        </Link>
        <nav className="menu">
          <Link href="/#trabajos">Trabajos</Link>
          <Link href="/#turnos">Turnos</Link>
          <Link href="/#puntos">Mis puntos</Link>
          <Link href="/#ubicacion">Ubicación</Link>
        </nav>
        <div className="fila">
          {usuario?.role === 'admin' && <Link href="/admin" className="btn chico">Admin</Link>}
          {usuario ? (
            <Link href="/cuenta" className="btn chico">Mi cuenta</Link>
          ) : (
            <Link href="/login" className="btn chico">Iniciar sesión</Link>
          )}
        </div>
      </div>
      <div className="stripe" />
    </header>
  );
}
