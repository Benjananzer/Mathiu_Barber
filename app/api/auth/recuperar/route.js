import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { hash, tokenAleatorio, baseUrl } from '@/lib/auth';
import { emailValido } from '@/lib/turnos';
import { enviarMail, plantilla } from '@/lib/mail';

export async function POST(req) {
  const { email: raw } = await req.json().catch(() => ({}));
  const email = String(raw || '').trim().toLowerCase();
  if (!emailValido(email)) return NextResponse.json({ error: 'Ingresá un correo válido.' }, { status: 400 });

  const r = await sql`select count(*)::int as n from login_tokens
                      where email = ${email} and created_at > now() - interval '10 minutes'`;
  if (r[0].n >= 3) {
    return NextResponse.json({ error: 'Pediste muchos links. Probá de nuevo en unos minutos.' }, { status: 429 });
  }

  // Siempre se responde lo mismo, exista o no la cuenta (no se revela quién tiene cuenta)
  const u = await sql`select id from users where email = ${email}`;
  if (u[0]) {
    const token = tokenAleatorio();
    await sql`insert into login_tokens (token_hash, email, expira_en)
              values (${hash(token)}, ${email}, now() + interval '30 minutes')`;
    try {
      await enviarMail({
        to: email,
        subject: 'Restablecé tu contraseña · Mathiu Barber',
        html: plantilla({
          titulo: 'Restablecé tu contraseña',
          texto: 'Tocá el botón para elegir una contraseña nueva. El link vale 30 minutos y se usa una sola vez.',
          boton: 'Elegir contraseña nueva',
          url: `${baseUrl(req)}/restablecer?token=${token}`,
          extra: 'Si no lo pediste vos, ignorá este correo: tu contraseña no cambia.',
        }),
      });
    } catch (e) {
      console.error('Error enviando mail de recuperación', e);
      return NextResponse.json({ error: 'No pudimos enviar el correo. Probá de nuevo.' }, { status: 500 });
    }
  }
  return NextResponse.json({ ok: true });
}
