'use client';
import { useState } from 'react';

const Tijera = () => (
  <svg className="tijera" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" />
  </svg>
);

export default function Trabajos({ items }) {
  const [filtro, setFiltro] = useState('todo');
  const [abierto, setAbierto] = useState(null);
  const lista = items.filter((t) => filtro === 'todo' || t.tipo === (filtro === 'fotos' ? 'foto' : 'video'));

  return (
    <>
      <div className="cab">
        <div>
          <h2>Trabajos</h2>
          <p className="suave" style={{ margin: 0 }}>Fotos y videos de los últimos cortes.</p>
        </div>
        <div className="fila">
          {[['todo', 'Todo'], ['fotos', 'Fotos'], ['videos', 'Videos']].map(([id, n]) => (
            <button key={id} className={`chip ${filtro === id ? 'on' : ''}`} onClick={() => setFiltro(id)}>{n}</button>
          ))}
        </div>
      </div>

      <div className="trabajos">
        {lista.map((t, i) => {
          const contenido = (
            <>
              {t.src ? (t.tipo === 'video'
                ? <video src={t.src} muted playsInline preload="metadata" />
                : <img src={t.src} alt={t.titulo || 'Trabajo'} loading="lazy" />) : <Tijera />}
              <span className="tag">{t.tipo === 'video' ? 'Video' : 'Foto'}</span>
              {t.tipo === 'video' && <span className="play" aria-hidden="true">▶</span>}
              {t.titulo && <span className="tit">{t.titulo}</span>}
            </>
          );
          return t.src ? (
            <button key={(t.id ?? t.titulo) + '-' + i} className="trabajo" onClick={() => setAbierto(t)} aria-label={`Ver ${t.titulo || 'trabajo'}`}>{contenido}</button>
          ) : (
            <div key={t.titulo + i} className="trabajo">{contenido}</div>
          );
        })}
      </div>

      {abierto && (
        <div className="modal-fondo" role="dialog" aria-modal="true" onClick={() => setAbierto(null)}>
          <div className="visor" onClick={(e) => e.stopPropagation()}>
            {abierto.tipo === 'video'
              ? <video src={abierto.src} controls autoPlay playsInline />
              : <img src={abierto.src} alt={abierto.titulo || 'Trabajo'} />}
            {abierto.titulo && <p className="suave" style={{ textAlign: 'center', margin: '10px 0 0' }}>{abierto.titulo}</p>}
            <button className="btn chico" style={{ margin: '12px auto 0', display: 'block' }} autoFocus onClick={() => setAbierto(null)}>Cerrar</button>
          </div>
        </div>
      )}
    </>
  );
}
