import { NextRequest } from "next/server";
import { db, initDb } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

// PATCH /api/admin/inventory/[id] — Actualiza SKU y stock mínimo
// body: { sku?: string | null, minStock?: number }
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  let body: { sku?: unknown; minStock?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  const sets: string[] = [];
  const args: (string | number | null)[] = [];

  if ("sku" in body) {
    if (body.sku !== null && typeof body.sku !== "string") {
      return Response.json({ error: "SKU inválido" }, { status: 400 });
    }
    const sku = typeof body.sku === "string" ? body.sku.trim().toUpperCase().slice(0, 40) || null : null;
    sets.push("sku = ?");
    args.push(sku);
  }
  if ("minStock" in body) {
    const min = body.minStock;
    if (typeof min !== "number" || !Number.isInteger(min) || min < 0 || min > 1_000_000) {
      return Response.json({ error: "El stock mínimo debe ser un entero ≥ 0" }, { status: 400 });
    }
    sets.push("min_stock = ?");
    args.push(min);
  }
  if (sets.length === 0) {
    return Response.json({ error: "Nada que actualizar" }, { status: 400 });
  }

  await initDb();
  const { id } = await params;

  if ("sku" in body && args[0]) {
    const dup = await db.execute({
      sql: "SELECT name FROM products WHERE sku = ? AND id != ?",
      args: [args[0], id],
    });
    if (dup.rows.length) {
      return Response.json({ error: `El SKU ya lo usa "${dup.rows[0].name}"` }, { status: 409 });
    }
  }

  const res = await db.execute({
    sql: `UPDATE products SET ${sets.join(", ")}, updated_at = datetime('now') WHERE id = ?`,
    args: [...args, id],
  });
  if (res.rowsAffected === 0) {
    return Response.json({ error: "Producto no encontrado" }, { status: 404 });
  }
  return Response.json({ ok: true });
}
