import Link from 'next/link';

const ITEMS = [
  ['puntos', '/admin', 'Puntos'],
  ['turnos', '/admin/turnos', 'Turnos'],
  ['ganancias', '/admin/ganancias', 'Ganancias'],
  ['trabajos', '/admin/trabajos', 'Fotos y videos'],
  ['horarios', '/admin/horarios', 'Horarios y precios'],
  ['qr', '/admin/qr', 'QR del mostrador'],
];

export default function AdminNav({ activo }) {
  return (
    <nav className="fila noimprimir" style={{ marginBottom: 28 }} aria-label="Panel del barbero">
      {ITEMS.map(([id, href, nombre]) => (
        <Link key={id} href={href} className={`chip ${activo === id ? 'on' : ''}`}>{nombre}</Link>
      ))}
    </nav>
  );
}
