export const pesos = (n) => '$' + Number(n || 0).toLocaleString('es-AR');

// canje: 'ninguno' | 'descuento' (10%) | 'gratis'
export const precioFinal = (base, canje) =>
  canje === 'gratis' ? 0 : canje === 'descuento' ? Math.round((base * 90) / 100) : base;
