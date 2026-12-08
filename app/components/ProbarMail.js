'use client';
import { useState } from 'react';

export default function ProbarMail() {
  const [estado, setEstado] = useState(null);
  const [cargando, setCargando] = useState(false);

  async function probar() {
    setCargando(true); setEstado(null);
    const r = await fetch('/api/admin/probar-mail', { method: 'POST' });
    const j = await r.json().catch(() => ({}));
    setEstado(r.ok ? { ok: true, t: `Enviado a ${j.a}. Revisá tu bandeja (y spam).` } : { ok: false, t: j.error || 'Error desconocido.' });
    setCargando(false);
  }

  return (
    <div className="card" style={{ marginBottom: 28 }}>
      <div className="cab" style={{ marginBottom: 0 }}>
        <div>
          <b>Correos</b>
          <div className="suave" style={{ fontSize: '.9rem' }}>Mandá un mail de prueba a tu cuenta para ver si la confirmación de turnos funciona.</div>
        </div>
        <button className="btn chico" onClick={probar} disabled={cargando}>{cargando ? 'Enviando…' : 'Probar envío de correos'}</button>
      </div>
      {estado && <p className={estado.ok ? 'ok' : 'error'} role="status" style={{ marginBottom: 0, overflowWrap: 'anywhere' }}>{estado.t}</p>}
    </div>
  );
}
