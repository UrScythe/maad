import { createClient } from "@libsql/client";

// Conexión a la base de datos (Turso en producción, SQLite local en dev)
const dbUrl =
  process.env.TURSO_DATABASE_URL && process.env.TURSO_DATABASE_URL.trim().length > 0
    ? process.env.TURSO_DATABASE_URL.trim()
    : "file:local.db";

const authToken =
  process.env.TURSO_AUTH_TOKEN && process.env.TURSO_AUTH_TOKEN.trim().length > 0
    ? process.env.TURSO_AUTH_TOKEN.trim()
    : undefined;

export const db = createClient({
  url: dbUrl,
  authToken,
});

// Inicializa la tabla de productos si no existe
export async function initDb() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      price TEXT NOT NULL,
      original_price TEXT,
      discount TEXT,
      soon INTEGER DEFAULT 0,
      image TEXT NOT NULL,
      images TEXT DEFAULT '[]',
      specs TEXT DEFAULT '[]',
      sort_order INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `);
}

export interface DbProduct {
  id: string;
  name: string;
  category: string;
  description: string;
  price: string;
  original_price?: string;
  discount?: string;
  soon: number;
  image: string;
  images: string;
  specs: string;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}
