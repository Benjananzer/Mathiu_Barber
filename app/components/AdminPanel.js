'use client';
import { useState } from 'react';
import { CONFIG } from '@/lib/config';

const iniciales = (u) => ((u.nombre?.[0] || u.email[0]) + (u.apellido?.[0] || '')).toUpperCase();

export default function AdminPanel() {
  const [q, setQ] = useState('');
  const [lista, setLista] = useState(null);
  const [msg, setMsg] = useState({ t: '', ok: true });
  const [custom, setCustom] = useState({});

  async function buscar(e) {
    e?.preventDefault();
    setMsg({ t: '', ok: true });
    if (q.trim().length < 2) return setMsg({ t: 'Escribí al menos 2 letras.', ok: false });
    const r = await fetch(`/api/admin/usuarios?q=${encodeURIComponent(q)}`);
    const j = await r.json();
    if (!r.ok) return setMsg({ t: j.error || 'Error', ok: false });
    setLista(j.usuarios);
  }

  async function mover(u, body, texto) {
    setMsg({ t: '', ok: true });
    const r = await fetch('/api/admin/puntos', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: u.id, ...body }),
    });
    const j = await r.json();
    if (!r.ok) return setMsg({ t: j.error || 'Error', ok: false });
    setLista((l) => l.map((x) => (x.id === u.id ? { ...x, puntos: j.puntos } : x)));
    setCustom((c) => ({ ...c, [u.id]: '' }));
    setMsg({ t: `${texto}. ${u.nombre || u.email} ahora tiene ${j.puntos} puntos.`, ok: true });
  }

  return (
    <div>
      <form onSubmit={buscar} className="buscador">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre, apellido, teléfono o correo" />
        <button className="btn rojo">Buscar</button>
      </form>
      {msg.t && <p className={msg.ok ? 'ok' : 'error'} role="status" style={{ marginTop: 10 }}>{msg.t}</p>}
      {lista && lista.length === 0 && <p className="suave" style={{ marginTop: 14 }}>No encontramos cuentas. El cliente tiene que crear su cuenta en la página primero.</p>}

      <div className="clientes">
        {lista?.map((u) => (
          <div className="cliente" key={u.id}>
            <div className="cliente-top">
              <span className="avatar">{iniciales(u)}</span>
              <div className="cliente-datos">
                <b>{[u.nombre, u.apellido].filter(Boolean).join(' ') || '(sin nombre)'}</b>
                <span className="suave">{u.email}{u.telefono ? ` · ${u.telefono}` : ''}</span>
              </div>
              <span className="pts-badge"><b>{u.puntos}</b> pts</span>
            </div>
            <div className="cliente-acciones">
              <div className="btn-grupo">
                {[1, 2, 3].map((n) => (
                  <button key={n} className="btn chico rojo" onClick={() => mover(u, { delta: n, motivo: 'tarjeta física' }, `Sumaste ${n}`)}>+{n}</button>
                ))}
                <button className="btn chico" onClick={() => mover(u, { delta: -1 }, 'Restaste 1')}>−1</button>
              </div>
              <div className="btn-grupo">
                <input type="number" min="-20" max="20" placeholder="±" aria-label="Cantidad de puntos"
                  value={custom[u.id] ?? ''} onChange={(e) => setCustom({ ...custom, [u.id]: e.target.value })} />
                <button className="btn chico" disabled={!custom[u.id]} onClick={() => mover(u, { delta: Number(custom[u.id]), motivo: 'tarjeta física' }, 'Ajuste aplicado')}>Aplicar</button>
              </div>
              {u.puntos >= CONFIG.puntos.gratis && (
                <button className="btn chico" onClick={() => confirm('¿Canjear corte gratis?') && mover(u, { canje: true }, 'Corte gratis canjeado')}>Canjear corte gratis</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
