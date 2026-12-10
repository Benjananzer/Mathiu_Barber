import Link from 'next/link';
import Header from './components/Header';
import Trabajos from './components/Trabajos';
import BookingForm from './components/BookingForm';
import PuntosCard from './components/PuntosCard';
import { getUsuario, puntosDe } from '@/lib/auth';
import { diasDisponibles } from '@/lib/fechas';
import { getHorario, getBloqueos, getPrecios } from '@/lib/horarios';
import { getTrabajos } from '@/lib/trabajos';
import { pesos } from '@/lib/format';
import { CONFIG } from '@/lib/config';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const usuario = await getUsuario();
  const puntos = usuario ? await puntosDe(usuario.id) : 0;
  const [horario, bloqueos, precios, trabajos] = await Promise.all([getHorario(), getBloqueos(), getPrecios(), getTrabajos()]);
  const galeria = trabajos.length ? trabajos.map((t) => ({ id: t.id, tipo: t.tipo, titulo: t.titulo, src: t.url })) : CONFIG.trabajos;

  return (
    <>
      <Header usuario={usuario} />

      <section className="hero">
        <div className="wrap">
          <img src="/logo.svg" alt={`Logo de ${CONFIG.nombre}`} />
          <div>
            <p className="coral">Barbería · {CONFIG.ciudad.replace(' · ', ', ')}</p>
            <h1>{CONFIG.nombre}</h1>
            <p>Cortes, fades y barba. Sacá tu turno online, juntá puntos en cada visita y llevate un corte gratis.</p>
            <ul className="pills">
              <li>Turnos online</li>
              <li>Puntos en cada visita</li>
              <li>{CONFIG.ciudad.replace(' · ', ', ')}</li>
            </ul>
            <div className="fila" style={{ justifyContent: 'inherit' }}>
              <a href="#turnos" className="btn rojo">Sacar turno</a>
              <a href="#trabajos" className="btn">Ver trabajos</a>
            </div>
          </div>
        </div>
      </section>

      <section className="pasos-sec">
        <div className="wrap pasos">
          <div><b>1</b><h3>Elegí tu turno</h3><p>Servicio, día y horario, todo desde el celular.</p></div>
          <div><b>2</b><h3>Confirmalo por mail</h3><p>Te llega un correo y con un toque queda reservado.</p></div>
          <div><b>3</b><h3>Sumá puntos</h3><p>{CONFIG.puntos.descuento} puntos: 10% off · {CONFIG.puntos.gratis} puntos: corte gratis.</p></div>
        </div>
      </section>

      <section id="servicios">
        <div className="wrap">
          <h2>Servicios</h2>
          <p className="suave" style={{ margin: '12px 0 0' }}>Elegí lo que necesitás y reservá tu horario.</p>
          <div className="servicios">
            {CONFIG.servicios.map((s) => (
              <a key={s.id} href="#turnos" className="servicio">
                <span><h3>{s.nombre}</h3><p>{s.desc}</p></span>
                <b>{pesos(precios[s.id] ?? s.precio)}</b>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section id="trabajos" className="alt"><div className="wrap"><Trabajos items={galeria} /></div></section>

      <section id="turnos">
        <div className="wrap">
          <h2>Sacá tu turno</h2>
          <p className="suave">Elegí servicio, día, horario y cómo vas a pagar.</p>
          <BookingForm puntos={puntos} precios={precios} dias={diasDisponibles(horario, bloqueos)} usuario={usuario ? { nombre: usuario.nombre, apellido: usuario.apellido, telefono: usuario.telefono, email: usuario.email } : null} />
        </div>
      </section>

      <section id="puntos" className="alt">
        <div className="wrap" style={{ display: 'grid', gap: 32, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', alignItems: 'center' }}>
          <div>
            <h2>Tus puntos</h2>
            <p className="suave" style={{ maxWidth: '44ch' }}>
              Tu cuenta y tu tarjeta comparten los mismos puntos. Cada vez que escaneás el QR del mostrador se suma un punto.
              A los {CONFIG.puntos.descuento} puntos tenés 10% de descuento y a los {CONFIG.puntos.gratis}, un corte gratis.
            </p>
          </div>
          {usuario ? (
            <PuntosCard puntos={puntos} />
          ) : (
            <div className="card">
              <h3 style={{ fontSize: '1.5rem', marginBottom: 8 }}>Iniciá sesión para ver tu tarjeta</h3>
              <p className="suave">Con tu cuenta ves tus puntos, tus premios y tus turnos.</p>
              <div className="fila">
                <Link href="/login?next=/cuenta" className="btn rojo">Iniciar sesión</Link>
                <Link href="/login?modo=registro&next=/cuenta" className="btn">Crear cuenta</Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="ubicacion">
        <div className="wrap">
          <h2>Dónde estamos</h2>
          <p style={{ fontSize: '1.2rem', margin: '12px 0 0' }}><b>{CONFIG.direccion}</b></p>
          <p className="suave" style={{ margin: 0 }}>{CONFIG.ciudad}</p>
          <p className="suave">{CONFIG.horariosTexto}</p>
          <div className="fila">
            <a className="btn rojo" href={CONFIG.mapsUrl} target="_blank" rel="noopener noreferrer">Cómo llegar</a>
            <a className="btn" href={`https://instagram.com/${CONFIG.instagram}`} target="_blank" rel="noopener noreferrer">@{CONFIG.instagram}</a>
          </div>
        </div>
      </section>

      <div className="stripe" />
      <footer>
        <div className="wrap">
          <span>© {CONFIG.nombre} · {CONFIG.ciudad.replace(' · ', ', ')}</span>
          <a href={`https://instagram.com/${CONFIG.instagram}`} target="_blank" rel="noopener noreferrer">@{CONFIG.instagram}</a>
        </div>
      </footer>
    </>
  );
}
