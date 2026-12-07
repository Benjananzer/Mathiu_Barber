'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CONFIG } from '@/lib/config';
import { etiquetaDia } from '@/lib/fechas';

export default function TurnoActions({ token, estado, cambiable, dias }) {
  const router = useRouter();
  const [msg, setMsg] = useState('');
  const [cargando, setCargando] = useState(false);
  const [modo, setModo] = useState(null); // 'modificar'
  const [fecha, setFecha] = useState(dias[0]);
  const [hora, setHora] = useState(null);
  const [horas, setHoras] = useState([]);

  useEffect(() => {
    if (modo !== 'modificar') return;
    let vivo = true;
    setHora(null);
    fetch(`/api/disponibilidad?fecha=${fecha}`).then((r) => r.json()).then((j) => vivo && setHoras(j.horas || []));
    return () => { vivo = false; };
  }, [modo, fecha]);

  async function accion(a, extra = {}) {
    if (a === 'cancelar' && !confirm('¿Seguro que querés cancelar el turno?')) return;
    setCargando(true); setMsg('');
    const r = await fetch(`/api/turnos/${token}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accion: a, ...extra }),
    });
    const j = await r.json().catch(() => ({}));
    setCargando(false);
    if (!r.ok) return setMsg(j.error || 'Algo salió mal.');
    setModo(null);
    router.refresh();
  }

  if (estado === 'pendiente') {
    return (
      <div>
        <div className="fila">
          <button className="btn rojo" disabled={cargando} onClick={() => accion('confirmar')}>Confirmar turno</button>
          <button className="btn" disabled={cargando} onClick={() => accion('cancelar')}>Cancelar</button>
        </div>
        {msg && <p className="error" role="alert">{msg}</p>}
      </div>
    );
  }
  if (estado !== 'confirmado') return null;
  if (!cambiable) {
    return <p className="aviso">Ya no se puede cancelar ni modificar online (faltan menos de {CONFIG.limiteCambioHoras} horas). Escribinos por Instagram: @{CONFIG.instagram}.</p>;
  }
  return (
    <div>
      {modo !== 'modificar' ? (
        <div className="fila">
          <button className="btn" onClick={() => setModo('modificar')}>Modificar horario</button>
          <button className="btn" disabled={cargando} onClick={() => accion('cancelar')}>Cancelar turno</button>
        </div>
      ) : (
        <div>
          <p className="paso">Nuevo día</p>
          <div className="dias">
            {dias.map((f) => { const e = etiquetaDia(f); return (
              <button key={f} className={`dia ${fecha === f ? 'on' : ''}`} onClick={() => setFecha(f)}><span>{e.corto}</span><b>{e.num}</b></button>
            ); })}
          </div>
          <p className="paso">Nuevo horario</p>
          <div className="fila">
            {horas.map((h) => (
              <button key={h.hora} disabled={!h.libre} className={`chip ${hora === h.hora ? 'on' : ''}`} onClick={() => setHora(h.hora)}>{h.hora}</button>
            ))}
          </div>
          <div className="fila" style={{ marginTop: 16 }}>
            <button className="btn rojo" disabled={!hora || cargando} onClick={() => accion('modificar', { fecha, hora })}>Guardar cambio</button>
            <button className="btn" onClick={() => setModo(null)}>Volver</button>
          </div>
        </div>
      )}
      <p className="aviso">Podés cancelar o modificar hasta {CONFIG.limiteCambioHoras} horas antes del turno.</p>
      {msg && <p className="error" role="alert">{msg}</p>}
    </div>
  );
}
