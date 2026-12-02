import { NextRequest } from "next/server";
import { nanoid } from "nanoid";
import { db, initDb, getMovements, type MovementType } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

const TYPES: MovementType[] = ["entrada", "salida", "ajuste"];
const MAX_QTY = 1_000_000;

// GET /api/admin/inventory/movements?productId=xxx — Historial
export async function GET(request: NextRequest) {
  if (!(await isAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const productId = request.nextUrl.searchParams.get("productId") ?? undefined;
  return Response.json(await getMovements(productId, productId ? 100 : 50));
}

// POST /api/admin/inventory/movements — Registra una entrada, salida o ajuste
// body: { productId, type, quantity, note? }
//   entrada/salida: quantity = unidades que entran o salen (> 0)
//   ajuste: quantity = stock real contado (>= 0)
export async function POST(request: NextRequest) {
  if (!(await isAuthenticated())) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  let body: { productId?: unknown; type?: unknown; quantity?: unknown; note?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  const { productId, type, quantity } = body;
  const note = typeof body.note === "string" ? body.note.trim().slice(0, 300) || null : null;

  if (typeof productId !== "string" || !productId) {
    return Response.json({ error: "Falta el producto" }, { status: 400 });
  }
  if (!TYPES.includes(type as MovementType)) {
    return Response.json({ error: "Tipo de movimiento inválido" }, { status: 400 });
  }
  if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 0 || quantity > MAX_QTY) {
    return Response.json({ error: "La cantidad debe ser un número entero válido" }, { status: 400 });
  }
  if (type !== "ajuste" && quantity === 0) {
    return Response.json({ error: "La cantidad debe ser mayor que 0" }, { status: 400 });
  }

  await initDb();
  const tx = await db.transaction("write");
  try {
    const current = await tx.execute({ sql: "SELECT stock FROM products WHERE id = ?", args: [productId] });
    if (!current.rows.length) {
      await tx.rollback();
      return Response.json({ error: "Producto no encontrado" }, { status: 404 });
    }
    const stock = Number(current.rows[0].stock ?? 0);

    let delta: number;
    if (type === "entrada") delta = quantity;
    else if (type === "salida") delta = -quantity;
    else delta = quantity - stock;

    const stockAfter = stock + delta;
    if (stockAfter < 0) {
      await tx.rollback();
      return Response.json(
        { error: `No hay suficiente stock: quedan ${stock} unidad${stock === 1 ? "" : "es"}` },
        { status: 409 }
      );
    }
    if (type === "ajuste" && delta === 0) {
      await tx.rollback();
      return Response.json({ error: "El stock ya es ese valor" }, { status: 400 });
    }

    await tx.execute({
      sql: "UPDATE products SET stock = ?, updated_at = datetime('now') WHERE id = ?",
      args: [stockAfter, productId],
    });
    const id = nanoid(10);
    await tx.execute({
      sql: `INSERT INTO stock_movements (id, product_id, type, quantity, stock_after, note)
            VALUES (?, ?, ?, ?, ?, ?)`,
      args: [id, productId, type as string, delta, stockAfter, note],
    });
    await tx.commit();

    return Response.json({ ok: true, id, stock: stockAfter, delta });
  } catch (err) {
    await tx.rollback().catch(() => {});
    throw err;
  } finally {
    tx.close();
  }
}
