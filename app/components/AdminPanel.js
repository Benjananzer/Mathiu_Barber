'use client';
import { useState } from 'react';
import { CONFIG } from '@/lib/config';

export default function AdminPanel() {
  const [q, setQ] = useState('');
  const [lista, setLista] = useState(null);
  const [msg, setMsg] = useState('');
  const [custom, setCustom] = useState({});

  async function buscar(e) {
    e?.preventDefault();
    setMsg('');
    const r = await fetch(`/api/admin/usuarios?q=${encodeURIComponent(q)}`);
    const j = await r.json();
    if (!r.ok) return setMsg(j.error || 'Error');
    setLista(j.usuarios);
    if (q.trim().length < 2) setMsg('Escribí al menos 2 letras.');
  }

  async function mover(u, body, texto) {
    setMsg('');
    const r = await fetch('/api/admin/puntos', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: u.id, ...body }),
    });
    const j = await r.json();
    if (!r.ok) return setMsg(j.error || 'Error');
    setLista((l) => l.map((x) => (x.id === u.id ? { ...x, puntos: j.puntos } : x)));
    setMsg(`${texto} · ${u.nombre || u.email} ahora tiene ${j.puntos} puntos.`);
  }

  return (
    <div>
      <form onSubmit={buscar} className="fila" style={{ marginBottom: 16 }}>
        <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre, correo o teléfono" style={{ flex: 1, minWidth: 220, marginTop: 0 }} />
        <button className="btn rojo">Buscar</button>
      </form>
      {msg && <p className="ok" role="status">{msg}</p>}
      {lista && lista.length === 0 && <p className="suave">No encontramos cuentas. El cliente tiene que iniciar sesión al menos una vez.</p>}
      <div className="lista">
        {lista?.map((u) => (
          <div className="item" key={u.id}>
            <div>
              <b>{[u.nombre, u.apellido].filter(Boolean).join(' ') || '(sin nombre)'}</b>
              <div className="suave" style={{ fontSize: '.85rem' }}>{u.email}{u.telefono ? ` · ${u.telefono}` : ''}</div>
            </div>
            <div className="fila" style={{ alignItems: 'center' }}>
              <b style={{ fontSize: '1.3rem' }}>{u.puntos} pts</b>
              <button className="btn chico" onClick={() => mover(u, { delta: -1 }, 'Restado 1')}>−1</button>
              {[1, 2, 3].map((n) => (
                <button key={n} className="btn chico rojo" onClick={() => mover(u, { delta: n, motivo: 'tarjeta física' }, `Sumados ${n}`)}>+{n}</button>
              ))}
              <input type="number" min="-20" max="20" placeholder="±" style={{ width: 64, marginTop: 0 }}
                value={custom[u.id] ?? ''} onChange={(e) => setCustom({ ...custom, [u.id]: e.target.value })} />
              <button className="btn chico" onClick={() => mover(u, { delta: Number(custom[u.id]), motivo: 'tarjeta física' }, 'Ajustado')} disabled={!custom[u.id]}>Aplicar</button>
              {u.puntos >= CONFIG.puntos.gratis && (
                <button className="btn chico" onClick={() => confirm('¿Canjear corte gratis?') && mover(u, { canje: true }, 'Corte gratis canjeado')}>Canjear gratis</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
