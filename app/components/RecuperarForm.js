'use client';
import { useState } from 'react';

export default function RecuperarForm() {
  const [email, setEmail] = useState('');
  const [estado, setEstado] = useState('form');
  const [error, setError] = useState('');

  async function enviar(e) {
    e.preventDefault();
    setError(''); setEstado('enviando');
    const r = await fetch('/api/auth/recuperar', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }),
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok) return setEstado('enviado');
    setError(j.error || 'Algo salió mal.');
    setEstado('form');
  }

  if (estado === 'enviado') {
    return (
      <div className="card">
        <h3 style={{ fontSize: '1.5rem', marginBottom: 8 }}>Revisá tu correo</h3>
        <p>Si existe una cuenta con <b>{email}</b>, te enviamos un link para elegir una contraseña nueva. Vale 30 minutos.</p>
        <p className="suave">Si no lo ves, mirá en la carpeta de spam.</p>
      </div>
    );
  }
  return (
    <form className="card" onSubmit={enviar}>
      <label className="campo">Correo de tu cuenta
        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" />
      </label>
      <button className="btn rojo" style={{ width: '100%', marginTop: 16 }} disabled={estado === 'enviando'}>
        {estado === 'enviando' ? 'Enviando…' : 'Enviarme el link'}
      </button>
      <p className="aviso">Te mandamos un correo para confirmar que sos vos y elegir una contraseña nueva.</p>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
