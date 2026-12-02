import { NextRequest } from "next/server";
import { db, initDb } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";
import { nanoid } from "nanoid";

export const dynamic = "force-dynamic";

// GET /api/admin/products — Lista todos los productos
export async function GET() {
  await initDb();
  const result = await db.execute(
    "SELECT * FROM products ORDER BY sort_order ASC, created_at ASC"
  );
  const rows = result.rows.map((row) => ({
    ...row,
    images: JSON.parse((row.images as string) || "[]"),
    specs: JSON.parse((row.specs as string) || "[]"),
    soon: row.soon === 1,
  }));
  return Response.json(rows);
}

// POST /api/admin/products — Crea un nuevo producto
export async function POST(request: NextRequest) {
  if (!(await isAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  await initDb();
  const body = await request.json();

  // Obtener el max sort_order actual
  const maxResult = await db.execute(
    "SELECT MAX(sort_order) as max_order FROM products"
  );
  const maxOrder = (maxResult.rows[0]?.max_order as number) ?? 0;

  const id = body.id || nanoid(8);
  await db.execute({
    sql: `INSERT INTO products 
      (id, name, category, description, price, original_price, discount, soon, image, images, specs, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id,
      body.name,
      body.category,
      body.description,
      body.price,
      body.originalPrice ?? null,
      body.discount ?? null,
      body.soon ? 1 : 0,
      body.image,
      JSON.stringify(body.images ?? []),
      JSON.stringify(body.specs ?? []),
      maxOrder + 1,
    ],
  });

  return Response.json({ ok: true, id });
}

// PUT /api/admin/products — Reordena los productos (drag & drop)
export async function PUT(request: NextRequest) {
  if (!(await isAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  await initDb();
  const { order } = await request.json(); // order: string[] de IDs en nuevo orden

  for (let i = 0; i < order.length; i++) {
    await db.execute({
      sql: "UPDATE products SET sort_order = ? WHERE id = ?",
      args: [i, order[i]],
    });
  }

  return Response.json({ ok: true });
}
