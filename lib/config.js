// Todo lo que el barbero puede querer cambiar está acá.
export const CONFIG = {
  nombre: 'Mathiu Barber',
  direccion: 'San Martín 1683',
  ciudad: 'Franck · Santa Fe',
  instagram: 'mathiuu.barber',
  horariosTexto: 'Lunes a sábado · 10 a 13 y 15 a 20 hs', // editá con los horarios reales
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=San+Mart%C3%ADn+1683+Franck+Santa+Fe',

  servicios: [
    // Precios iniciales (en pesos). El barbero los cambia desde Admin → Horarios y precios
    { id: 'corte', nombre: 'Corte', precio: 8000, desc: 'Corte clásico o moderno, a tu estilo.' },
    { id: 'corte-barba', nombre: 'Corte y barba', precio: 12000, desc: 'Corte más perfilado y arreglo de barba.' },
    { id: 'corte-nino', nombre: 'Corte niño', precio: 6000, desc: 'Corte para los más chicos.' },
  ],
  pagos: [
    { id: 'efectivo', nombre: 'Efectivo', detalle: 'Pagás en el local cuando te atienden.' },
    { id: 'transferencia', nombre: 'Transferencia', detalle: 'Te mostramos el alias al confirmar y mandás el comprobante.' },
  ],
  alias: 'TU.ALIAS.AQUI', // alias para transferencias (se muestra al confirmar el turno)

  horas: ['10:00', '11:00', '12:00', '15:00', '16:00', '17:00', '18:00', '19:00'],
  diasAbiertos: [1, 2, 3, 4, 5, 6], // 0 = domingo ... 6 = sábado
  diasAdelante: 14,

  anticipacionMinHoras: 1, // mínimo de anticipación para pedir un turno
  limiteCambioHoras: 3, // hasta cuántas horas antes se puede cancelar o modificar
  vencePendienteMin: 30, // minutos para confirmar desde el correo
  maxTurnosActivos: 2, // por correo o teléfono

  // canje: 3 puntos = 10% de descuento · 6 puntos = corte gratis (solo en los servicios de gratisServicios)
  puntos: { descuento: 3, gratis: 6, horasEntreEscaneos: 12, gratisServicios: ['corte', 'corte-nino'] },

  // Fotos y videos: poné los archivos en /public/trabajos y listalos acá
  trabajos: [
    { tipo: 'foto', titulo: 'Fade clásico' },
    { tipo: 'video', titulo: 'Proceso de corte' },
    { tipo: 'foto', titulo: 'Corte y barba' },
    { tipo: 'foto', titulo: 'Degradé alto' },
    { tipo: 'video', titulo: 'Antes y después' },
    { tipo: 'foto', titulo: 'Corte niño' },
    { tipo: 'foto', titulo: 'Textura y volumen' },
    { tipo: 'video', titulo: 'Perfilado' },
    // con archivo real: { tipo: 'foto', titulo: 'Fade', src: '/trabajos/fade.jpg' },
  ],
};
