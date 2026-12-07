import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import crypto from 'node:crypto';
import { sql } from './db';

const clave = () => new TextEncoder().encode(process.env.AUTH_SECRET);

export const hash = (t) => crypto.createHash('sha256').update(t).digest('hex');
export const tokenAleatorio = (n = 32) => crypto.randomBytes(n).toString('hex');

// Contraseñas: scrypt con sal propia (sin librerías extra)
export function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  return `${salt}:${crypto.scryptSync(pw, salt, 64).toString('hex')}`;
}
export function checkPassword(pw, guardada) {
  if (!guardada) return false;
  const [salt, h] = guardada.split(':');
  const a = crypto.scryptSync(pw, salt, 64);
  const b = Buffer.from(h, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function firmarSesion(userId) {
  return new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('30d')
    .sign(clave());
}

export const opcionesCookie = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
};

export async function getUsuario() {
  const c = cookies().get('session')?.value;
  if (!c) return null;
  try {
    const { payload } = await jwtVerify(c, clave());
    const r = await sql`select id, email, nombre, apellido, telefono, role from users where id = ${payload.uid}`;
    return r[0] || null;
  } catch {
    return null;
  }
}

// Solo rutas internas (evita redirecciones a otros sitios)
export const rutaSegura = (n) => (typeof n === 'string' && n.startsWith('/') && !n.startsWith('//') ? n : '/cuenta');

export function baseUrl(req) {
  return process.env.APP_URL || new URL(req.url).origin;
}

export async function puntosDe(userId) {
  const r = await sql`select coalesce(sum(delta),0)::int as total from puntos_mov where user_id = ${userId}`;
  return r[0].total;
}
