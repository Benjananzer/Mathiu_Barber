'use client';
import { useEffect, useState } from 'react';
import { CONFIG } from '@/lib/config';
import { etiquetaDia, fechaLarga } from '@/lib/fechas';
import { pesos, precioFinal } from '@/lib/format';

const CAMPOS = {
  nombre: { label: 'Nombre', type: 'text', ac: 'given-name', ph: 'Tu nombre' },
  apellido: { label: 'Apellido', type: 'text', ac: 'family-name', ph: 'Tu apellido' },
  telefono: { label: 'Teléfono', type: 'tel', ac: 'tel', ph: 'Ej: 342 000 0000' },
  email: { label: 'Correo electrónico', type: 'email', ac: 'email', ph: 'tu@correo.com' },
};
const VALIDOS = {
  nombre: (v) => v.trim().length > 0,
  apellido: (v) => v.trim().length > 0,
  telefono: (v) => v.replace(/\D/g, '').length >= 8,
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
};

export default function BookingForm({ dias, usuario, puntos = 0, precios = {} }) {
  const [servicio, setServicio] = useState(CONFIG.servicios[0].id);
  const [fecha, setFecha] = useState(dias[0]);
  const [hora, setHora] = useState(null);
  const [horas, setHoras] = useState([]);
  const [pago, setPago] = useState(CONFIG.pagos[0].id);
  const [canje, setCanje] = useState('ninguno');
  const [d, setD] = useState({ nombre: '', apellido: '', telefono: '', email: '' });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [listo, setListo] = useState(null);
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    if (!fecha) return;
    let vivo = true;
    setHora(null);
    setHoras([]);
    fetch(`/api/disponibilidad?fecha=${fecha}`)
      .then((r) => r.json())
      .then((j) => vivo && setHoras(j.horas || []))
      .catch(() => vivo && setError('No pudimos cargar los horarios.'));
    return () => { vivo = false; };
  }, [fecha, recarga]);

  const set = (k) => (e) => setD({ ...d, [k]: e.target.value });

  // Con cuenta iniciada solo se piden los datos que la cuenta no tenga
  const pedir = usuario ? ['nombre', 'apellido', 'telefono'].filter((k) => !usuario[k]) : ['nombre', 'apellido', 'telefono', 'email'];
  const completo = hora && pedir.every((k) => VALIDOS[k](d[k]));

  // Canje de puntos
  const { descuento, gratis, gratisServicios } = CONFIG.puntos;
  const puedeDesc = !!usuario && puntos >= descuento;
  const puedeGratis = !!usuario && puntos >= gratis && gratisServicios.includes(servicio);
  const canjeEf = canje === 'gratis' && !puedeGratis ? 'ninguno' : canje === 'descuento' && !puedeDesc ? 'ninguno' : canje;
  const base = precios[servicio] ?? 0;
  const final = precioFinal(base, canjeEf);
  const costo = canjeEf === 'gratis' ? gratis : canjeEf === 'descuento' ? descuento : 0;

  async function enviar() {
    setEnviando(true); setError('');
    const r = await fetch('/api/turnos', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...d, servicio, pago, fecha, hora, canje: canjeEf }),
    });
    const j = await r.json().catch(() => ({}));
    setEnviando(false);
    if (!r.ok) {
      setError(j.error || 'Algo salió mal.');
      if (r.status === 409) setRecarga((n) => n + 1);
      return;
    }
    setListo({ email: usuario?.email || d.email, minutos: j.minutos, puntos: j.puntosUsados });
  }

  const cerrarAviso = () => {
    setListo(null);
    setHora(null);
    setCanje('ninguno');
    setD({ nombre: '', apellido: '', telefono: '', email: '' });
    setRecarga((n) => n + 1);
    if (usuario) window.location.reload(); // actualiza los puntos
  };

  if (dias.length === 0) {
    return <div className="card angosto"><h3 style={{ fontSize: '1.5rem' }}>Sin turnos por ahora</h3><p className="suave">No hay horarios disponibles en este momento. Probá más tarde o escribinos por Instagram.</p></div>;
  }

  const nomServ = CONFIG.servicios.find((s) => s.id === servicio).nombre;
  const nomPago = CONFIG.pagos.find((p) => p.id === pago).nombre;

  return (
    <>
      {listo && (
        <div className="modal-fondo" role="dialog" aria-modal="true" aria-labelledby="aviso-titulo">
          <div className="modal">
            <h3 id="aviso-titulo">Solicitud de turno recibida</h3>
            <p className="modal-grande">
              Para finalizar la reserva, es necesario que confirme su turno desde el correo electrónico que le enviamos a <b>{listo.email}</b>.
            </p>
            <p>
              El horario permanecerá reservado durante {listo.minutos} minutos. Transcurrido ese plazo sin confirmación, el turno se cancelará automáticamente y el horario volverá a estar disponible.
            </p>
            {listo.puntos > 0 && <p>Se descontaron <b>{listo.puntos} puntos</b> de su tarjeta. Si el turno no se confirma o se cancela, se le devolverán.</p>}
            <p className="suave">Si no encuentra el mensaje, le recomendamos revisar la carpeta de correo no deseado (spam).</p>
            <button className="btn rojo" autoFocus onClick={cerrarAviso}>Entendido</button>
          </div>
        </div>
      )}

      <div className="turnos-grid">
        <div>
          <p className="paso">1 · Servicio</p>
          <div className="fila">
            {CONFIG.servicios.map((s) => (
              <button key={s.id} className={`chip ${servicio === s.id ? 'on' : ''}`} onClick={() => setServicio(s.id)}>
                {s.nombre} · {pesos(precios[s.id] ?? 0)}
              </button>
            ))}
          </div>

          <p className="paso">2 · Día</p>
          <div className="dias">
            {dias.map((f) => {
              const e = etiquetaDia(f);
              return (
                <button key={f} className={`dia ${fecha === f ? 'on' : ''}`} onClick={() => setFecha(f)}>
                  <span>{e.corto}</span><b>{e.num}</b>
                </button>
              );
            })}
          </div>

          <p className="paso">3 · Horario</p>
          <div className="fila">
            {horas.length === 0 && <span className="suave">Cargando horarios…</span>}
            {horas.map((h) => (
              <button key={h.hora} disabled={!h.libre} className={`chip ${hora === h.hora ? 'on' : ''}`} onClick={() => setHora(h.hora)}>{h.hora}</button>
            ))}
          </div>

          <p className="paso">4 · Forma de pago</p>
          <div className="pagos">
            {CONFIG.pagos.map((p) => (
              <button key={p.id} className={`pago ${pago === p.id ? 'on' : ''}`} onClick={() => setPago(p.id)}>
                <b>{p.nombre}</b><small>{p.detalle}</small>
              </button>
            ))}
          </div>

          <p className="paso">5 · Tus datos</p>
          {usuario && (
            <div className="card" style={{ padding: 16 }}>
              <b>{[usuario.nombre, usuario.apellido].filter(Boolean).join(' ') || 'Tu cuenta'}</b>
              <div className="suave" style={{ fontSize: '.9rem' }}>{usuario.email}{usuario.telefono ? ` · ${usuario.telefono}` : ''}</div>
            </div>
          )}
          {pedir.length > 0 && (
            <div className="campos" style={{ marginTop: usuario ? 12 : 0 }}>
              {pedir.map((k) => (
                <label key={k} className="campo">{CAMPOS[k].label}
                  <input type={CAMPOS[k].type} autoComplete={CAMPOS[k].ac} value={d[k]} onChange={set(k)} placeholder={CAMPOS[k].ph} />
                </label>
              ))}
            </div>
          )}
          <p className="aviso">
            {usuario
              ? `Te enviamos el correo de confirmación a ${usuario.email}. El turno no queda reservado hasta que lo confirmes desde ahí.`
              : 'Te mandamos un correo para confirmar. El turno no queda reservado hasta que lo confirmes desde ahí.'}
          </p>
          <p className="aviso">Podés cancelar o modificar tu turno hasta {CONFIG.limiteCambioHoras} horas antes.</p>

          {puedeDesc && (
            <>
              <p className="paso">6 · Canjear puntos (tenés {puntos})</p>
              <div className="pagos">
                <button className={`pago ${canjeEf === 'ninguno' ? 'on' : ''}`} onClick={() => setCanje('ninguno')}>
                  <b>No canjear</b><small>Pagás el precio común y seguís sumando puntos.</small>
                </button>
                <button className={`pago ${canjeEf === 'descuento' ? 'on' : ''}`} onClick={() => setCanje('descuento')}>
                  <b>10% de descuento</b><small>Usa {descuento} puntos.</small>
                </button>
                <button className={`pago ${canjeEf === 'gratis' ? 'on' : ''}`} disabled={!puedeGratis} onClick={() => setCanje('gratis')}>
                  <b>Corte gratis</b>
                  <small>{puntos < gratis ? `Necesitás ${gratis} puntos.` : !gratisServicios.includes(servicio) ? 'Solo en Corte o Corte niño.' : `Usa ${gratis} puntos.`}</small>
                </button>
              </div>
              {costo > 0 && <p className="aviso">Los puntos se descuentan al pedir el turno y se devuelven si no lo confirmás o lo cancelás.</p>}
            </>
          )}
        </div>

        <aside className="card resumen">
          <h3>Tu turno</h3>
          <dl>
            <dt>Servicio</dt><dd>{nomServ}</dd>
            <dt>Día</dt><dd>{fechaLarga(fecha)}</dd>
            <dt>Hora</dt><dd>{hora ? `${hora} hs` : '—'}</dd>
            <dt>Pago</dt><dd>{nomPago}</dd>
            <dt>Precio</dt>
            <dd>
              {canjeEf === 'gratis' ? <b>Gratis</b> : canjeEf === 'descuento' ? <><s className="suave">{pesos(base)}</s> <b>{pesos(final)}</b></> : <b>{pesos(final)}</b>}
            </dd>
            {costo > 0 && (<><dt>Puntos</dt><dd>−{costo}</dd></>)}
          </dl>
          <button className="btn rojo" style={{ width: '100%' }} disabled={!completo || enviando} onClick={enviar}>
            {enviando ? 'Enviando…' : 'Solicitar turno'}
          </button>
          {!completo && <p className="aviso">Elegí un horario y completá los datos que faltan para continuar.</p>}
          {error && <p className="error" role="alert">{error}</p>}
        </aside>
      </div>
    </>
  );
}
