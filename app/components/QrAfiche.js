'use client';

export default function QrAfiche({ svg, url, nombre, instagram, direccion, descuento, gratis }) {
  function descargar() {
    const grande = svg.replace('<svg ', '<svg width="1000" height="1000" ');
    const img = new Image();
    img.onload = () => {
      const S = 1200, m = 100;
      const c = document.createElement('canvas');
      c.width = c.height = S;
      const x = c.getContext('2d');
      x.fillStyle = '#f2f0eb';
      x.fillRect(0, 0, S, S);
      x.drawImage(img, m, m, S - 2 * m, S - 2 * m);
      c.toBlob((b) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(b);
        a.download = 'qr-mathiu-barber.png';
        a.click();
      });
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(grande);
  }

  return (
    <div>
      <div className="fila noimprimir" style={{ marginBottom: 18 }}>
        <button className="btn rojo" onClick={() => window.print()}>Imprimir afiche</button>
        <button className="btn" onClick={descargar}>Descargar QR (PNG)</button>
        <a className="btn" href={url} target="_blank" rel="noopener noreferrer">Probar el QR</a>
      </div>
      <p className="suave noimprimir" style={{ fontSize: '.85rem', overflowWrap: 'anywhere' }}>
        Este QR lleva a una dirección propia de tu página con una clave. Quien lo escanea inicia sesión y suma 1 punto (máximo uno cada 12 horas). No lo publiques en redes.
      </p>

      <div className="afiche">
        <div className="stripe" style={{ borderRadius: 4, marginBottom: 18 }} />
        <h3 style={{ fontSize: '1.3rem', color: 'var(--suave)' }}>{nombre} · Programa de fidelidad</h3>
        <h2>Sumá <span style={{ color: 'var(--coral)' }}>un punto</span> en cada visita</h2>
        <div className="qr" dangerouslySetInnerHTML={{ __html: svg }} />
        <p style={{ margin: '14px 0 0' }}>Abrí la cámara de tu celular y escaneá.</p>
        <div className="premios">
          <div>{descuento} puntos<br />10% off</div>
          <div>{gratis} puntos<br />Corte gratis</div>
        </div>
        <p className="suave" style={{ marginTop: 16, fontSize: '.85rem' }}>@{instagram} · {direccion}</p>
      </div>
    </div>
  );
}
