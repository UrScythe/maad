import { redirect, notFound } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { db, initDb } from "@/lib/db";
import ProductForm from "../../components/ProductForm";
import { PageHeader } from "../../components/ui";
export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const authed = await isAuthenticated();
  if (!authed) redirect("/admin/login");

  const { id } = await params;
  await initDb();
  const result = await db.execute({
    sql: "SELECT * FROM products WHERE id = ?",
    args: [id],
  });

  if (!result.rows.length) notFound();

  const row = result.rows[0];
  const product = {
    id: row.id as string,
    name: row.name as string,
    category: row.category as string,
    description: row.description as string,
    price: row.price as string,
    originalPrice: (row.original_price as string) ?? "",
    discount: (row.discount as string) ?? "",
    soon: row.soon === 1,
    image: row.image as string,
    images: JSON.parse((row.images as string) || "[]"),
    specs: JSON.parse((row.specs as string) || "[]"),
  };

  return (
    <>
      <PageHeader
        index="01"
        section="Catálogo / Editar"
        title="Editar producto"
        description={product.name}
      />
      <ProductForm mode="edit" initialData={product} />
    </>
  );
}
