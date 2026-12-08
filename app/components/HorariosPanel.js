'use client';
import { useState } from 'react';
import { fechaLarga } from '@/lib/fechas';
import { CONFIG } from '@/lib/config';

const DIAS = [[1, 'Lun'], [2, 'Mar'], [3, 'Mié'], [4, 'Jue'], [5, 'Vie'], [6, 'Sáb'], [0, 'Dom']];

export default function HorariosPanel({ inicial, bloqueosIniciales, preciosIniciales, hoy }) {
  // ---- precios
  const [precios, setPrecios] = useState(preciosIniciales);
  const [msgP, setMsgP] = useState({ t: '', ok: true });

  // ---- horario semanal
  const [dias, setDias] = useState(inicial.diasAbiertos);
  const [horas, setHoras] = useState(inicial.horas);
  const [adelante, setAdelante] = useState(inicial.diasAdelante);
  const [nueva, setNueva] = useState('');
  const [msgH, setMsgH] = useState({ t: '', ok: true });

  // ---- bloqueos
  const [bloqueos, setBloqueos] = useState(bloqueosIniciales);
  const [fecha, setFecha] = useState('');
  const [todo, setTodo] = useState(true);
  const [sel, setSel] = useState([]);
  const [motivo, setMotivo] = useState('');
  const [msgB, setMsgB] = useState({ t: '', ok: true });

  const alternarDia = (n) => setDias((d) => (d.includes(n) ? d.filter((x) => x !== n) : [...d, n]));
  const agregarHora = () => {
    if (!/^\d{2}:\d{2}$/.test(nueva) || horas.includes(nueva)) return;
    setHoras([...horas, nueva].sort());
    setNueva('');
  };

  async function guardarHorario() {
    setMsgH({ t: '', ok: true });
    const r = await fetch('/api/admin/horario', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ diasAbiertos: dias, horas, diasAdelante: Number(adelante) }),
    });
    const j = await r.json().catch(() => ({}));
    setMsgH(r.ok ? { t: 'Horario guardado. Ya se ve en la página.', ok: true } : { t: j.error || 'Error', ok: false });
  }

  async function guardarPrecios() {
    setMsgP({ t: '', ok: true });
    const r = await fetch('/api/admin/precios', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ precios: Object.fromEntries(Object.entries(precios).map(([k, v]) => [k, Number(v)])) }),
    });
    const j = await r.json().catch(() => ({}));
    setMsgP(r.ok ? { t: 'Precios guardados. Valen para los turnos nuevos.', ok: true } : { t: j.error || 'Error', ok: false });
  }

  async function bloquear() {
    setMsgB({ t: '', ok: true });
    const r = await fetch('/api/admin/bloqueos', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fecha, horas: todo ? [] : sel, motivo }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return setMsgB({ t: j.error || 'Error', ok: false });
    setBloqueos(j.bloqueos);
    setSel([]); setMotivo('');
    setMsgB({
      t: j.conflictos > 0
        ? `Bloqueado. Atención: ya hay ${j.conflictos} turno(s) en ese horario. Cancelalos desde la sección Turnos.`
        : 'Bloqueado.',
      ok: j.conflictos === 0,
    });
  }

  async function quitar(id) {
    const r = await fetch('/api/admin/bloqueos', {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }),
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok) setBloqueos(j.bloqueos);
  }

  return (
    <div style={{ display: 'grid', gap: 32, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', alignItems: 'start' }}>
      <section className="card" style={{ padding: 26 }}>
        <h3 style={{ fontSize: '1.5rem', marginBottom: 6 }}>Horario de atención</h3>
        <p className="suave" style={{ marginTop: 0 }}>Los cambios valen para los turnos nuevos. Los turnos ya pedidos no se modifican.</p>

        <p className="paso">Días que atendés</p>
        <div className="fila">
          {DIAS.map(([n, nombre]) => (
            <button key={n} type="button" className={`chip ${dias.includes(n) ? 'on' : ''}`} onClick={() => alternarDia(n)}>{nombre}</button>
          ))}
        </div>

        <p className="paso">Horarios de cada día</p>
        <div className="fila">
          {horas.map((h) => (
            <button key={h} type="button" className="chip on" title="Quitar" onClick={() => setHoras(horas.filter((x) => x !== h))}>{h} ✕</button>
          ))}
        </div>
        <div className="fila" style={{ marginTop: 12, alignItems: 'center' }}>
          <input type="time" value={nueva} onChange={(e) => setNueva(e.target.value)} style={{ width: 140, marginTop: 0 }} />
          <button type="button" className="btn chico" onClick={agregarHora} disabled={!nueva}>Agregar horario</button>
        </div>

        <p className="paso">¿Con cuántos días de anticipación se puede pedir turno?</p>
        <input type="number" min="1" max="60" value={adelante} onChange={(e) => setAdelante(e.target.value)} style={{ width: 120, marginTop: 0 }} />

        <div style={{ marginTop: 22 }}>
          <button type="button" className="btn rojo" onClick={guardarHorario}>Guardar horario</button>
        </div>
        {msgH.t && <p className={msgH.ok ? 'ok' : 'error'} role="status">{msgH.t}</p>}
      </section>

      <section className="card" style={{ padding: 26 }}>
        <h3 style={{ fontSize: '1.5rem', marginBottom: 6 }}>Bloquear un día u horario</h3>
        <p className="suave" style={{ marginTop: 0 }}>Para feriados, vacaciones o un rato que no vas a estar. Los clientes no van a poder pedir turno ahí.</p>

        <label className="campo">Fecha
          <input type="date" min={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} />
        </label>

        <div className="fila" style={{ marginTop: 14 }}>
          <button type="button" className={`chip ${todo ? 'on' : ''}`} onClick={() => setTodo(true)}>Todo el día</button>
          <button type="button" className={`chip ${!todo ? 'on' : ''}`} onClick={() => setTodo(false)}>Solo algunos horarios</button>
        </div>

        {!todo && (
          <div className="fila" style={{ marginTop: 12 }}>
            {horas.map((h) => (
              <button key={h} type="button" className={`chip ${sel.includes(h) ? 'on' : ''}`}
                onClick={() => setSel(sel.includes(h) ? sel.filter((x) => x !== h) : [...sel, h])}>{h}</button>
            ))}
          </div>
        )}

        <label className="campo" style={{ marginTop: 14 }}>Motivo (opcional)
          <input type="text" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ej: feriado, vacaciones" maxLength={100} />
        </label>

        <div style={{ marginTop: 18 }}>
          <button type="button" className="btn rojo" onClick={bloquear} disabled={!fecha || (!todo && sel.length === 0)}>Bloquear</button>
        </div>
        {msgB.t && <p className={msgB.ok ? 'ok' : 'error'} role="status">{msgB.t}</p>}

        <h3 style={{ fontSize: '1.2rem', margin: '28px 0 10px' }}>Bloqueos activos</h3>
        {bloqueos.length === 0 && <p className="suave">No hay días ni horarios bloqueados.</p>}
        <div className="lista">
          {bloqueos.map((b) => (
            <div className="item" key={b.id}>
              <span>
                <b>{fechaLarga(b.fecha)}</b> · {b.hora ? `${b.hora} hs` : 'Todo el día'}
                {b.motivo && <><br /><span className="suave">{b.motivo}</span></>}
              </span>
              <button type="button" className="btn chico" onClick={() => quitar(b.id)}>Quitar</button>
            </div>
          ))}
        </div>
      </section>

      <section className="card" style={{ padding: 26 }}>
        <h3 style={{ fontSize: '1.5rem', marginBottom: 6 }}>Precios de los servicios</h3>
        <p className="suave" style={{ marginTop: 0 }}>Los cambios valen para los turnos nuevos. Las ganancias de turnos anteriores no se modifican.</p>
        {CONFIG.servicios.map((s) => (
          <label className="campo" key={s.id} style={{ marginTop: 12 }}>{s.nombre} (en pesos)
            <input type="number" min="0" step="100" value={precios[s.id] ?? 0} onChange={(e) => setPrecios({ ...precios, [s.id]: e.target.value })} />
          </label>
        ))}
        <div style={{ marginTop: 18 }}><button type="button" className="btn rojo" onClick={guardarPrecios}>Guardar precios</button></div>
        {msgP.t && <p className={msgP.ok ? 'ok' : 'error'} role="status">{msgP.t}</p>}
      </section>
    </div>
  );
}
