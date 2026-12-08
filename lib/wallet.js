import { SignJWT, importPKCS8 } from 'jose';
import { sql } from './db';
import { CONFIG } from './config';

// Variables: GOOGLE_WALLET_ISSUER_ID y GOOGLE_WALLET_SERVICE_ACCOUNT (el JSON de la clave, o ese JSON en base64)
function credenciales() {
  const issuer = process.env.GOOGLE_WALLET_ISSUER_ID;
  const raw = (process.env.GOOGLE_WALLET_SERVICE_ACCOUNT || '').trim();
  if (!issuer || !raw) return null;
  try {
    const j = JSON.parse(raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8'));
    if (!j.client_email || !j.private_key) return null;
    return { issuer, email: j.client_email, key: j.private_key.replace(/\\n/g, '\n') };
  } catch {
    return null;
  }
}

export const walletGoogleListo = () => !!credenciales();

const claseId = (c) => `${c.issuer}.mathiu_barber_fidelidad`;
const objetoId = (c, userId) => `${c.issuer}.mb_${userId}`;

async function puntosDeUsuario(userId) {
  const r = await sql`select coalesce(sum(delta),0)::int as total from puntos_mov where user_id = ${userId}`;
  return r[0].total;
}

function textoProximo(puntos) {
  const { descuento, gratis } = CONFIG.puntos;
  if (puntos >= gratis) return '¡Tenés un corte gratis! Canjealo al pedir tu turno.';
  if (puntos >= descuento) return `10% de descuento disponible · ${gratis - puntos} para tu corte gratis`;
  return `${descuento - puntos} para tu 10% de descuento`;
}

function claseGoogle(c, base) {
  return {
    id: claseId(c),
    issuerName: CONFIG.nombre,
    reviewStatus: 'UNDER_REVIEW',
    programName: 'Tarjeta de fidelidad',
    hexBackgroundColor: '#d1121b',
    programLogo: {
      sourceUri: { uri: `${base}/logo.png` },
      contentDescription: { defaultValue: { language: 'es-AR', value: CONFIG.nombre } },
    },
  };
}

function objetoGoogle(c, u, puntos) {
  const codigo = `MB-${String(u.id).padStart(4, '0')}`;
  return {
    id: objetoId(c, u.id),
    classId: claseId(c),
    state: 'ACTIVE',
    accountId: codigo,
    accountName: [u.nombre, u.apellido].filter(Boolean).join(' ') || u.email,
    loyaltyPoints: { label: 'Puntos', balance: { int: puntos } },
    textModulesData: [
      { id: 'proximo', header: 'Próximo premio', body: textoProximo(puntos) },
      { id: 'como', header: 'Cómo sumar', body: 'Escaneá el QR del mostrador en cada visita.' },
    ],
    barcode: { type: 'QR_CODE', value: codigo, alternateText: codigo },
  };
}

// Link "Agregar a Google Wallet" firmado para un usuario
export async function enlaceGoogleWallet(u, base) {
  const c = credenciales();
  if (!c) return null;
  const puntos = await puntosDeUsuario(u.id);
  const jwt = await new SignJWT({
    iss: c.email,
    aud: 'google',
    typ: 'savetowallet',
    origins: [base],
    payload: { loyaltyClasses: [claseGoogle(c, base)], loyaltyObjects: [objetoGoogle(c, u, puntos)] },
  })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
    .setIssuedAt()
    .sign(await importPKCS8(c.key, 'RS256'));
  return `https://pay.google.com/gp/v/save/${jwt}`;
}

let cacheToken = null;
async function tokenGoogle(c) {
  if (cacheToken && cacheToken.vence > Date.now()) return cacheToken.valor;
  const assertion = await new SignJWT({ scope: 'https://www.googleapis.com/auth/wallet_object.issuer' })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
    .setIssuer(c.email)
    .setAudience('https://oauth2.googleapis.com/token')
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(await importPKCS8(c.key, 'RS256'));
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error_description || 'No se pudo autenticar con Google');
  cacheToken = { valor: j.access_token, vence: Date.now() + (j.expires_in - 120) * 1000 };
  return j.access_token;
}

// Actualiza los puntos de la tarjeta que el cliente tiene en su Wallet. Nunca rompe el flujo si falla.
export async function sincronizarWallet(userId) {
  const c = credenciales();
  if (!c || !userId) return;
  try {
    const r = await sql`select id, email, nombre, apellido from users where id = ${userId}`;
    if (!r[0]) return;
    const o = objetoGoogle(c, r[0], await puntosDeUsuario(userId));
    const res = await fetch(`https://walletobjects.googleapis.com/walletobjects/v1/loyaltyObject/${encodeURIComponent(o.id)}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${await tokenGoogle(c)}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ loyaltyPoints: o.loyaltyPoints, textModulesData: o.textModulesData }),
    });
    // 404 = el cliente todavía no agregó la tarjeta: es normal
    if (!res.ok && res.status !== 404) console.error('Google Wallet:', res.status, await res.text());
  } catch (e) {
    console.error('Google Wallet:', e.message);
  }
}
