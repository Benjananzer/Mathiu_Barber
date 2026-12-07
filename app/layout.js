import { Anton, Inter } from 'next/font/google';
import './globals.css';
import { CONFIG } from '@/lib/config';

const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--font-anton' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata = {
  title: `${CONFIG.nombre} · Barbería en Franck`,
  description: 'Cortes, fades y barba. Sacá tu turno online y juntá puntos en cada visita.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es-AR" className={`${anton.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
