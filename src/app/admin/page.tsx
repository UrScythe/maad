import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { db, initDb } from "@/lib/db";
import ProductList from "./components/ProductList";
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  // Verificar sesión
  const authed = await isAuthenticated();
  if (!authed) redirect("/admin/login");

  // Cargar productos
  await initDb();
  const result = await db.execute(
    "SELECT id, name, category, price, soon, image FROM products ORDER BY sort_order ASC, created_at ASC"
  );

  const products = result.rows.map((row) => ({
    id: row.id as string,
    name: row.name as string,
    category: row.category as string,
    price: row.price as string,
    soon: row.soon === 1,
    image: row.image as string,
  }));

  return <ProductList initialProducts={products} />;
}
