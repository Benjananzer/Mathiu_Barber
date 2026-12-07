'use client';
import { useState } from 'react';
import { upload } from '@vercel/blob/client';

// Achica las fotos del celular antes de subirlas (más rápido y liviano)
async function reducirImagen(file) {
  if (!file.type.startsWith('image/')) return file;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file;
  } catch {
    return file;
  }
}

const post = (metodo, cuerpo) =>
  fetch('/api/admin/trabajos', { method: metodo, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });

export default function TrabajosAdmin({ iniciales, blobListo }) {
  const [items, setItems] = useState(iniciales);
  const [titulos, setTitulos] = useState(Object.fromEntries(iniciales.map((t) => [t.id, t.titulo])));
  const [archivo, setArchivo] = useState(null);
  const [titulo, setTitulo] = useState('');
  const [subiendo, setSubiendo] = useState(false);
  const [msg, setMsg] = useState({ t: '', ok: true });

  const refrescar = (lista) => {
    setItems(lista);
    setTitulos(Object.fromEntries(lista.map((t) => [t.id, t.titulo])));
  };

  async function subir(e) {
    e.preventDefault();
    if (!archivo) return;
    setSubiendo(true);
    setMsg({ t: 'Subiendo… no cierres la página.', ok: true });
    try {
      const f = await reducirImagen(archivo);
      const tipo = f.type.startsWith('video/') ? 'video' : 'foto';
      const nombre = `trabajos/${Date.now()}-${f.name.replace(/[^\w.-]/g, '_')}`;
      const blob = await upload(nombre, f, { access: 'public', handleUploadUrl: '/api/admin/trabajos/upload' });
      const r = await post('POST', { url: blob.url, tipo, titulo });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'No se pudo guardar.');
      refrescar(j.trabajos);
      setArchivo(null); setTitulo('');
      e.target.reset();
      setMsg({ t: 'Subido. Ya se ve en la página.', ok: true });
    } catch (err) {
      setMsg({ t: err.message || 'No se pudo subir el archivo.', ok: false });
    }
    setSubiendo(false);
  }

  async function guardarTitulo(id) {
    const r = await post('PATCH', { id, titulo: titulos[id] });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { refrescar(j.trabajos); setMsg({ t: 'Nombre guardado.', ok: true }); }
  }

  async function borrar(id) {
    if (!confirm('¿Borrar este trabajo de la página?')) return;
    const r = await post('DELETE', { id });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { refrescar(j.trabajos); setMsg({ t: 'Borrado.', ok: true }); }
  }

  return (
    <div>
      {!blobListo && (
        <div className="card" style={{ marginBottom: 24, borderColor: 'var(--coral)' }}>
          <b>Falta configurar el almacenamiento de archivos.</b>
          <p className="suave" style={{ marginBottom: 0 }}>
            En Vercel: tu proyecto → Storage → Create → Blob → Connect to Project. Después hacé un nuevo deploy. Para probarlo en tu PC copiá el valor de <code>BLOB_READ_WRITE_TOKEN</code> en tu <code>.env.local</code>.
          </p>
        </div>
      )}

      <form className="card" onSubmit={subir} style={{ marginBottom: 28 }}>
        <h3 style={{ fontSize: '1.3rem', marginBottom: 14 }}>Subir foto o video</h3>
        <label className="campo">Archivo
          <input type="file" accept="image/*,video/mp4,video/quicktime,video/webm" required onChange={(e) => setArchivo(e.target.files?.[0] || null)} />
        </label>
        <label className="campo" style={{ marginTop: 12 }}>Nombre (aparece abajo, en gris)
          <input type="text" value={titulo} maxLength={80} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej: Fade clásico" />
        </label>
        <p className="aviso">Las fotos se achican solas. Para los videos conviene que sean cortos (hasta 100 MB).</p>
        <button className="btn rojo" disabled={!archivo || subiendo} style={{ marginTop: 8 }}>{subiendo ? 'Subiendo…' : 'Subir'}</button>
        {msg.t && <p className={msg.ok ? 'ok' : 'error'} role="status">{msg.t}</p>}
      </form>

      <h3 style={{ fontSize: '1.3rem', marginBottom: 12 }}>Trabajos publicados ({items.length})</h3>
      {items.length === 0 && <p className="suave">Todavía no subiste nada. Mientras tanto, la página muestra lugares vacíos de ejemplo.</p>}
      <div className="trabajos-admin">
        {items.map((t) => (
          <div className="card" key={t.id} style={{ padding: 14 }}>
            <div className="trabajo" style={{ aspectRatio: '4/3', marginBottom: 12 }}>
              {t.tipo === 'video' ? <video src={t.url} preload="metadata" controls /> : <img src={t.url} alt={titulos[t.id] || 'Trabajo'} loading="lazy" />}
              <span className="tag">{t.tipo === 'video' ? 'Video' : 'Foto'}</span>
            </div>
            <input type="text" value={titulos[t.id] ?? ''} maxLength={80} onChange={(e) => setTitulos({ ...titulos, [t.id]: e.target.value })} placeholder="Nombre" style={{ marginTop: 0 }} />
            <div className="fila" style={{ marginTop: 10 }}>
              <button type="button" className="btn chico rojo" disabled={(titulos[t.id] ?? '') === t.titulo} onClick={() => guardarTitulo(t.id)}>Guardar nombre</button>
              <button type="button" className="btn chico" onClick={() => borrar(t.id)}>Borrar</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
