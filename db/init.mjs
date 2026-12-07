// Crea las tablas en Neon: npm run db:init
import { neon } from '@neondatabase/serverless';
import { readFileSync } from 'node:fs';

const sql = neon(process.env.DATABASE_URL);
const script = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');
for (const stmt of script.split(';').map((s) => s.trim()).filter(Boolean)) {
  await sql.query(stmt);
}
console.log('Tablas creadas.');
