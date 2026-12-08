'use client';
import { useState } from 'react';

export default function DatosCuenta({ usuario }) {
  const [d, setD] = useState({ nombre: usuario.nombre || '', apellido: usuario.apellido || '', telefono: usuario.telefono || '' });
  const [m1, setM1] = useState({ t: '', ok: true });
  const [p, setP] = useState({ actual: '', nueva: '' });
  const [m2, setM2] = useState({ t: '', ok: true });

  async function guardar(e) {
    e.preventDefault();
    setM1({ t: '', ok: true });
    const r = await fetch('/api/cuenta', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
    const j = await r.json().catch(() => ({}));
    setM1(r.ok ? { t: 'Datos guardados.', ok: true } : { t: j.error || 'Error', ok: false });
  }

  async function cambiar(e) {
    e.preventDefault();
    setM2({ t: '', ok: true });
    const r = await fetch('/api/cuenta/password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) setP({ actual: '', nueva: '' });
    setM2(r.ok ? { t: 'Contraseña actualizada.', ok: true } : { t: j.error || 'Error', ok: false });
  }

  return (
    <div style={{ display: 'grid', gap: 24, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))' }}>
      <form className="card" onSubmit={guardar}>
        <h3 style={{ fontSize: '1.3rem', marginBottom: 14 }}>Mis datos</h3>
        <div className="campos">
          <label className="campo">Nombre<input type="text" required value={d.nombre} onChange={(e) => setD({ ...d, nombre: e.target.value })} /></label>
          <label className="campo">Apellido<input type="text" required value={d.apellido} onChange={(e) => setD({ ...d, apellido: e.target.value })} /></label>
          <label className="campo" style={{ gridColumn: '1 / -1' }}>Teléfono<input type="tel" required value={d.telefono} onChange={(e) => setD({ ...d, telefono: e.target.value })} /></label>
          <label className="campo" style={{ gridColumn: '1 / -1' }}>Correo electrónico<input type="email" value={usuario.email} disabled /></label>
        </div>
        <p className="aviso">El correo identifica tu cuenta y no se puede cambiar.</p>
        <button className="btn rojo" style={{ marginTop: 12 }}>Guardar datos</button>
        {m1.t && <p className={m1.ok ? 'ok' : 'error'} role="status">{m1.t}</p>}
      </form>

      <form className="card" onSubmit={cambiar}>
        <h3 style={{ fontSize: '1.3rem', marginBottom: 14 }}>Cambiar contraseña</h3>
        <label className="campo">Contraseña actual
          <input type="password" required autoComplete="current-password" value={p.actual} onChange={(e) => setP({ ...p, actual: e.target.value })} />
        </label>
        <label className="campo" style={{ marginTop: 12 }}>Contraseña nueva
          <input type="password" required minLength={8} autoComplete="new-password" value={p.nueva} onChange={(e) => setP({ ...p, nueva: e.target.value })} />
        </label>
        <p className="aviso">Mínimo 8 caracteres.</p>
        <button className="btn rojo" style={{ marginTop: 12 }}>Cambiar contraseña</button>
        {m2.t && <p className={m2.ok ? 'ok' : 'error'} role="status">{m2.t}</p>}
      </form>
    </div>
  );
}
