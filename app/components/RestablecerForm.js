'use client';
import { useState } from 'react';

export default function RestablecerForm({ token }) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError('');
    if (a !== b) return setError('Las contraseñas no coinciden.');
    setEnviando(true);
    const r = await fetch('/api/auth/restablecer', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, password: a }),
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { window.location.href = j.next || '/cuenta'; return; }
    setError(j.error || 'Algo salió mal.');
    setEnviando(false);
  }

  return (
    <form className="card" onSubmit={enviar}>
      <label className="campo">Contraseña nueva
        <input type="password" required minLength={8} autoComplete="new-password" value={a} onChange={(e) => setA(e.target.value)} />
      </label>
      <label className="campo" style={{ marginTop: 12 }}>Repetí la contraseña
        <input type="password" required minLength={8} autoComplete="new-password" value={b} onChange={(e) => setB(e.target.value)} />
      </label>
      <p className="aviso">Mínimo 8 caracteres.</p>
      <button className="btn rojo" style={{ width: '100%', marginTop: 12 }} disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar contraseña'}</button>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
