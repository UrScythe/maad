import { db, initDb } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET /api/products — Pública, sin auth
export async function GET() {
  await initDb();
  const result = await db.execute(
    "SELECT * FROM products ORDER BY sort_order ASC, created_at ASC"
  );
  const rows = result.rows.map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    price: row.price,
    originalPrice: row.original_price ?? undefined,
    discount: row.discount ?? undefined,
    soon: row.soon === 1,
    image: row.image,
    images: JSON.parse((row.images as string) || "[]"),
    specs: JSON.parse((row.specs as string) || "[]"),
  }));
  return Response.json(rows);
}
