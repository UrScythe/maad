import { redirect, notFound } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { db, initDb } from "@/lib/db";
import ProductForm from "../../components/ProductForm";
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
    <div className="min-h-screen bg-[#080808]">
      <header className="sticky top-0 z-40 bg-[#080808]/90 backdrop-blur-md border-b border-neutral-900">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center gap-3">
          <a href="/admin" className="text-white text-2xl font-bauhaus lowercase hover:text-[#FF8000] transition-colors">
            maad
          </a>
          <span className="text-neutral-700 text-sm">/ Admin / Editar Producto</span>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Editar Producto</h1>
          <p className="text-neutral-500 text-sm mt-1 truncate">{product.name}</p>
        </div>
        <div className="bg-[#111] border border-neutral-900 rounded-3xl p-8">
          <ProductForm mode="edit" initialData={product} />
        </div>
      </main>
    </div>
  );
}
