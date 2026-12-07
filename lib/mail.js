import nodemailer from 'nodemailer';

let transporte;
function tr() {
  if (!transporte) {
    const port = Number(process.env.SMTP_PORT || 465);
    transporte = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporte;
}

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function plantilla({ titulo, texto, boton, url, extra }) {
  return `<div style="background:#0a0a0a;padding:24px;font-family:Arial,sans-serif">
  <div style="max-width:480px;margin:auto;background:#151515;border-radius:16px;padding:28px;color:#f2f0eb">
    <h1 style="margin:0 0 12px;font-size:22px;letter-spacing:1px">MATHIU BARBER</h1>
    <h2 style="margin:0 0 12px;font-size:18px;color:#ff6b73">${esc(titulo)}</h2>
    <p style="line-height:1.5;color:#c9c6bf">${texto}</p>
    ${boton ? `<p style="margin:24px 0"><a href="${url}" style="background:#d1121b;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold">${esc(boton)}</a></p>` : ''}
    ${extra ? `<p style="font-size:13px;color:#8d8a84;line-height:1.5">${extra}</p>` : ''}
  </div></div>`;
}

export async function enviarMail({ to, subject, html }) {
  await tr().sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, html });
}
