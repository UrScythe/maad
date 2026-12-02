import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import ProductForm from "../../components/ProductForm";
export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const authed = await isAuthenticated();
  if (!authed) redirect("/admin/login");

  return (
    <div className="min-h-screen bg-[#080808]">
      <header className="sticky top-0 z-40 bg-[#080808]/90 backdrop-blur-md border-b border-neutral-900">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center gap-3">
          <a href="/admin" className="text-white text-2xl font-bauhaus lowercase hover:text-[#FF8000] transition-colors">
            maad
          </a>
          <span className="text-neutral-700 text-sm">/ Admin / Nuevo Producto</span>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Nuevo Producto</h1>
          <p className="text-neutral-500 text-sm mt-1">
            Completa el formulario para publicar un nuevo producto en la tienda.
          </p>
        </div>
        <div className="bg-[#111] border border-neutral-900 rounded-3xl p-8">
          <ProductForm mode="create" />
        </div>
      </main>
    </div>
  );
}
