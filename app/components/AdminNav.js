import Link from 'next/link';

const I = (d) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

const ITEMS = [
  ['inicio', '/admin', 'Resumen', I(<><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></>)],
  ['turnos', '/admin/turnos', 'Turnos', I(<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>)],
  ['ganancias', '/admin/ganancias', 'Ganancias', I(<><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>)],
  ['puntos', '/admin#puntos', 'Puntos', I(<><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></>)],
  ['trabajos', '/admin/trabajos', 'Fotos y videos', I(<><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="M21 16l-5-5-9 9" /></>)],
  ['horarios', '/admin/horarios', 'Horarios y precios', I(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>)],
  ['qr', '/admin/qr', 'QR del mostrador', I(<><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><path d="M14 14h3v3M21 14v7h-4M14 21h.01" /></>)],
];

export default function AdminNav({ activo }) {
  return (
    <nav className="admin-tabs noimprimir" aria-label="Panel del barbero">
      {ITEMS.map(([id, href, nombre, icono]) => (
        <Link key={id} href={href} className={`tab ${activo === id || (activo === 'puntos' && id === 'inicio') ? 'on' : ''}`}>
          {icono}<span>{nombre}</span>
        </Link>
      ))}
    </nav>
  );
}
