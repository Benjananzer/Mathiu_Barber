import { NextResponse } from 'next/server';
import { getUsuario } from '@/lib/auth';
import { enviarMail, plantilla, faltantesMail } from '@/lib/mail';

// Solo el administrador: manda un mail de prueba a su propio correo y muestra el error real si falla
export async function POST() {
  const admin = await getUsuario();
  if (admin?.role !== 'admin') return NextResponse.json({ error: 'No autorizado' }, { status: 403 });

  const faltan = faltantesMail();
  if (faltan.length) {
    return NextResponse.json({ error: `Faltan variables en Vercel: ${faltan.join(', ')}.` }, { status: 400 });
  }
  try {
    await enviarMail({
      to: admin.email,
      subject: 'Prueba de correo · Mathiu Barber',
      html: plantilla({ titulo: 'Funciona', texto: 'Si recibiste este correo, el envío está bien configurado.' }),
    });
    return NextResponse.json({ ok: true, a: admin.email });
  } catch (e) {
    return NextResponse.json({ error: [e.code, e.responseCode, e.message].filter(Boolean).join(' · ') }, { status: 500 });
  }
}
