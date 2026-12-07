'use client';
import { useState } from 'react';

export default function LoginForm({ next, modoInicial }) {
  const [modo, setModo] = useState(modoInicial);
  const [d, setD] = useState({ nombre: '', apellido: '', telefono: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value });
  const registro = modo === 'registro';

  async function enviar(e) {
    e.preventDefault();
    setError('');
    setEnviando(true);
    const r = await fetch(registro ? '/api/auth/registro' : '/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...d, next }),
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { window.location.href = j.next || '/cuenta'; return; }
    setError(j.error || 'Algo salió mal.');
    setEnviando(false);
  }

  return (
    <form className="card" onSubmit={enviar}>
      <div className="fila" style={{ marginBottom: 18 }}>
        <button type="button" className={`chip ${!registro ? 'on' : ''}`} onClick={() => { setModo('login'); setError(''); }}>Iniciar sesión</button>
        <button type="button" className={`chip ${registro ? 'on' : ''}`} onClick={() => { setModo('registro'); setError(''); }}>Crear cuenta</button>
      </div>

      {registro && (
        <div className="campos" style={{ marginBottom: 12 }}>
          <label className="campo">Nombre<input type="text" required autoComplete="given-name" value={d.nombre} onChange={set('nombre')} /></label>
          <label className="campo">Apellido<input type="text" required autoComplete="family-name" value={d.apellido} onChange={set('apellido')} /></label>
          <label className="campo" style={{ gridColumn: '1 / -1' }}>Teléfono<input type="tel" required autoComplete="tel" value={d.telefono} onChange={set('telefono')} placeholder="Ej: 342 000 0000" /></label>
        </div>
      )}
      <label className="campo">Correo electrónico
        <input type="email" required autoComplete="email" value={d.email} onChange={set('email')} placeholder="tu@correo.com" />
      </label>
      <label className="campo" style={{ marginTop: 12 }}>Contraseña
        <input type="password" required minLength={registro ? 8 : undefined} autoComplete={registro ? 'new-password' : 'current-password'}
          value={d.password} onChange={set('password')} />
      </label>
      {!registro && <p style={{ textAlign: 'right', margin: '8px 0 0', fontSize: '.9rem' }}><a href="/recuperar" style={{ color: 'var(--coral)', fontWeight: 600 }}>¿Olvidaste tu contraseña?</a></p>}
      {registro && <p className="aviso">Mínimo 8 caracteres. No hace falta confirmar el correo: la cuenta queda activa al instante.</p>}

      <button className="btn rojo" style={{ width: '100%', marginTop: 16 }} disabled={enviando}>
        {enviando ? 'Un momento…' : registro ? 'Crear cuenta' : 'Entrar'}
      </button>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
