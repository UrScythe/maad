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

// Inicializa las tablas una sola vez por instancia del servidor
let initPromise: Promise<void> | null = null;
export function initDb(): Promise<void> {
  if (!initPromise) {
    initPromise = runMigrations().catch((err) => {
      initPromise = null; // reintenta en la próxima petición
      throw err;
    });
  }
  return initPromise;
}

async function runMigrations() {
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

  // Inventario: columnas nuevas en productos (se añaden si faltan)
  const info = await db.execute("PRAGMA table_info(products)");
  const columns = new Set(info.rows.map((r) => r.name as string));
  if (!columns.has("sku")) await db.execute("ALTER TABLE products ADD COLUMN sku TEXT");
  if (!columns.has("stock")) await db.execute("ALTER TABLE products ADD COLUMN stock INTEGER NOT NULL DEFAULT 0");
  if (!columns.has("min_stock")) await db.execute("ALTER TABLE products ADD COLUMN min_stock INTEGER NOT NULL DEFAULT 0");

  // Historial de movimientos de stock
  await db.execute(`
    CREATE TABLE IF NOT EXISTS stock_movements (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('entrada', 'salida', 'ajuste')),
      quantity INTEGER NOT NULL,
      stock_after INTEGER NOT NULL,
      note TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);
  await db.execute(
    "CREATE INDEX IF NOT EXISTS idx_stock_movements_product ON stock_movements (product_id, created_at DESC)"
  );
}

export type MovementType = "entrada" | "salida" | "ajuste";

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  image: string;
  sku: string | null;
  stock: number;
  minStock: number;
  soon: boolean;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName?: string;
  type: MovementType;
  quantity: number; // variación con signo (+ entra, − sale)
  stockAfter: number;
  note: string | null;
  createdAt: string;
}

export async function getInventory(): Promise<InventoryItem[]> {
  await initDb();
  const res = await db.execute(
    "SELECT id, name, category, image, sku, stock, min_stock, soon FROM products ORDER BY sort_order ASC, created_at ASC"
  );
  return res.rows.map((r) => ({
    id: r.id as string,
    name: r.name as string,
    category: r.category as string,
    image: r.image as string,
    sku: (r.sku as string | null) ?? null,
    stock: Number(r.stock ?? 0),
    minStock: Number(r.min_stock ?? 0),
    soon: r.soon === 1,
  }));
}

export async function getMovements(productId?: string, limit = 50): Promise<StockMovement[]> {
  await initDb();
  const res = await db.execute({
    sql: `SELECT m.*, p.name AS product_name FROM stock_movements m
          LEFT JOIN products p ON p.id = m.product_id
          ${productId ? "WHERE m.product_id = ?" : ""}
          ORDER BY m.created_at DESC, m.rowid DESC LIMIT ?`,
    args: productId ? [productId, limit] : [limit],
  });
  return res.rows.map((r) => ({
    id: r.id as string,
    productId: r.product_id as string,
    productName: (r.product_name as string) ?? undefined,
    type: r.type as MovementType,
    quantity: Number(r.quantity),
    stockAfter: Number(r.stock_after),
    note: (r.note as string | null) ?? null,
    createdAt: r.created_at as string,
  }));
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
