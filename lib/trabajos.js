import { sql } from './db';

export async function getTrabajos() {
  try {
    return await sql`select id, tipo, titulo, url from trabajos order by created_at desc, id desc`;
  } catch {
    return [];
  }
}
