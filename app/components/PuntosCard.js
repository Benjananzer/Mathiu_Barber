import { CONFIG } from '@/lib/config';

const Tijera = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" />
  </svg>
);

export default function PuntosCard({ puntos }) {
  const { descuento, gratis } = CONFIG.puntos;
  const faltan = gratis - puntos;
  const proximo =
    puntos >= gratis ? '¡Tenés un corte gratis! Pedíselo al barbero.'
    : puntos >= descuento ? `10% de descuento disponible · ${faltan} ${faltan === 1 ? 'punto' : 'puntos'} para tu corte gratis`
    : `${descuento - puntos} ${descuento - puntos === 1 ? 'punto' : 'puntos'} para tu 10% de descuento`;

  return (
    <div className="tarjeta">
      <div className="stripe" />
      <div className="in">
        <div className="top">
          <img src="/logo.svg" alt="" />
          <div><h3>{CONFIG.nombre}</h3><span className="suave">Tarjeta de fidelidad</span></div>
          <div className="pts"><small>PUNTOS</small>{puntos}/{gratis}</div>
        </div>
        <div className="sellos">
          {Array.from({ length: gratis }, (_, i) => {
            const n = i + 1;
            const on = puntos >= n;
            const premio = n === descuento || n === gratis;
            return (
              <div key={n} className={`sello ${on ? 'on' : ''} ${premio ? 'premio' : ''}`}>
                {n === descuento ? '10%' : n === gratis ? <small>GRATIS</small> : on ? <Tijera /> : n}
              </div>
            );
          })}
        </div>
        <span className="suave" style={{ fontSize: '.75rem', letterSpacing: '.1em' }}>PRÓXIMO PREMIO</span>
        <p className="proximo">{proximo}</p>
      </div>
    </div>
  );
}
