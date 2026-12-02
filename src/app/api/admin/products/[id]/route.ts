import { NextRequest } from "next/server";
import { db, initDb } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

// GET /api/admin/products/[id]
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await initDb();
  const { id } = await params;
  const result = await db.execute({
    sql: "SELECT * FROM products WHERE id = ?",
    args: [id],
  });

  if (!result.rows.length) {
    return Response.json({ error: "Producto no encontrado" }, { status: 404 });
  }

  const row = result.rows[0];
  return Response.json({
    ...row,
    images: JSON.parse((row.images as string) || "[]"),
    specs: JSON.parse((row.specs as string) || "[]"),
    soon: row.soon === 1,
  });
}

// PUT /api/admin/products/[id] — Actualiza un producto
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  await initDb();
  const { id } = await params;
  const body = await request.json();

  await db.execute({
    sql: `UPDATE products SET
      name = ?, category = ?, description = ?, price = ?,
      original_price = ?, discount = ?, soon = ?, image = ?,
      images = ?, specs = ?, updated_at = datetime('now')
      WHERE id = ?`,
    args: [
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
      id,
    ],
  });

  return Response.json({ ok: true });
}

// DELETE /api/admin/products/[id] — Elimina un producto
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  await initDb();
  const { id } = await params;
  await db.batch(
    [
      { sql: "DELETE FROM stock_movements WHERE product_id = ?", args: [id] },
      { sql: "DELETE FROM products WHERE id = ?", args: [id] },
    ],
    "write"
  );

  return Response.json({ ok: true });
}
