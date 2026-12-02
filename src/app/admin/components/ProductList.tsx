"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  GripVertical, Pencil, Trash2, Plus, ExternalLink,
  LogOut, Package, Eye, EyeOff, Loader2
} from "lucide-react";
import Image from "next/image";

interface Product {
  id: string;
  name: string;
  category: string;
  price: string;
  soon: boolean;
  image: string;
}

interface ProductListProps {
  initialProducts: Product[];
}

export default function ProductList({ initialProducts }: ProductListProps) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);

  // Drag & Drop
  const handleDragStart = (id: string) => setDraggingId(id);
  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggingId || draggingId === targetId) return;
    const from = products.findIndex((p) => p.id === draggingId);
    const to = products.findIndex((p) => p.id === targetId);
    if (from === -1 || to === -1) return;
    const reordered = [...products];
    const [moved] = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);
    setProducts(reordered);
  };
  const handleDragEnd = async () => {
    setDraggingId(null);
    setSavingOrder(true);
    await fetch("/api/admin/products", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order: products.map((p) => p.id) }),
    });
    setSavingOrder(false);
    router.refresh();
  };

  // Eliminar
  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`¿Eliminar "${name}"? Esta acción no se puede deshacer.`)) return;
    setDeletingId(id);
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setDeletingId(null);
    router.refresh();
  };

  // Logout
  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
  };

  return (
    <div className="min-h-screen bg-[#080808]">
      {/* Topbar */}
      <header className="sticky top-0 z-40 bg-[#080808]/90 backdrop-blur-md border-b border-neutral-900">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-white text-2xl font-bauhaus lowercase">maad</span>
            <span className="text-neutral-700 text-sm">/ Admin</span>
          </div>
          <div className="flex items-center gap-3">
            {savingOrder && (
              <span className="flex items-center gap-1.5 text-xs text-neutral-500">
                <Loader2 size={12} className="animate-spin" />
                Guardando orden...
              </span>
            )}
            <a
              href="/"
              target="_blank"
              className="flex items-center gap-1.5 text-neutral-500 hover:text-white text-xs font-medium transition-colors px-3 py-1.5 rounded-xl hover:bg-neutral-900"
            >
              <ExternalLink size={13} />
              Ver sitio
            </a>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-neutral-500 hover:text-red-400 text-xs font-medium transition-colors px-3 py-1.5 rounded-xl hover:bg-red-500/10"
            >
              <LogOut size={13} />
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-6 py-10">
        {/* Stats + Add button */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Productos</h1>
            <p className="text-neutral-500 text-sm mt-1">
              {products.length} producto{products.length !== 1 ? "s" : ""} · Arrastra para reordenar
            </p>
          </div>
          <button
            onClick={() => router.push("/admin/productos/nuevo")}
            id="add-product-btn"
            className="flex items-center gap-2 bg-[#FF8000] text-black font-bold px-5 py-2.5 rounded-2xl hover:bg-[#E67300] transition-all duration-300 shadow-[0_0_15px_rgba(255,128,0,0.2)] text-sm"
          >
            <Plus size={16} />
            Nuevo Producto
          </button>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {[
            {
              label: "Total",
              value: products.length,
              icon: Package,
              color: "text-white",
            },
            {
              label: "Activos",
              value: products.filter((p) => !p.soon).length,
              icon: Eye,
              color: "text-emerald-400",
            },
            {
              label: "Próximamente",
              value: products.filter((p) => p.soon).length,
              icon: EyeOff,
              color: "text-yellow-400",
            },
            {
              label: "Categorías",
              value: new Set(products.map((p) => p.category)).size,
              icon: Package,
              color: "text-[#FF8000]",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-[#111] border border-neutral-900 rounded-2xl p-5"
            >
              <p className="text-neutral-500 text-xs font-medium uppercase tracking-widest mb-2">
                {stat.label}
              </p>
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Product list */}
        {products.length === 0 ? (
          <div className="text-center py-20 bg-[#111] border border-neutral-900 rounded-3xl">
            <Package size={40} className="text-neutral-700 mx-auto mb-4" />
            <p className="text-neutral-400 font-medium mb-2">No hay productos aún</p>
            <p className="text-neutral-600 text-sm mb-6">Agrega tu primer producto</p>
            <button
              onClick={() => router.push("/admin/productos/nuevo")}
              className="bg-[#FF8000] text-black font-bold px-6 py-3 rounded-2xl hover:bg-[#E67300] transition-colors text-sm"
            >
              Agregar Producto
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {products.map((product) => (
              <div
                key={product.id}
                draggable
                onDragStart={() => handleDragStart(product.id)}
                onDragOver={(e) => handleDragOver(e, product.id)}
                onDragEnd={handleDragEnd}
                className={`group flex items-center gap-4 bg-[#111] border rounded-2xl px-4 py-3 transition-all duration-200 ${
                  draggingId === product.id
                    ? "border-[#FF8000]/50 shadow-[0_0_20px_rgba(255,128,0,0.1)] opacity-50 scale-[1.01]"
                    : "border-neutral-900 hover:border-neutral-700"
                }`}
              >
                {/* Drag handle */}
                <div className="cursor-grab active:cursor-grabbing text-neutral-700 group-hover:text-neutral-500 transition-colors shrink-0">
                  <GripVertical size={20} />
                </div>

                {/* Thumbnail */}
                <div className="w-12 h-12 shrink-0 bg-[#0a0a0a] rounded-xl overflow-hidden border border-neutral-800 flex items-center justify-center">
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={48}
                      height={48}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <Package size={18} className="text-neutral-700" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-white font-semibold text-sm truncate">
                      {product.name}
                    </p>
                    {product.soon && (
                      <span className="shrink-0 text-[9px] font-bold bg-white/10 text-white px-2 py-0.5 rounded-full uppercase">
                        Próximamente
                      </span>
                    )}
                  </div>
                  <p className="text-neutral-500 text-xs mt-0.5">
                    {product.category} · {product.price}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => router.push(`/admin/productos/${product.id}`)}
                    className="w-8 h-8 bg-[#1a1a1a] border border-neutral-800 rounded-xl flex items-center justify-center text-neutral-400 hover:text-white hover:border-neutral-600 transition-all"
                    title="Editar"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={() => handleDelete(product.id, product.name)}
                    disabled={deletingId === product.id}
                    className="w-8 h-8 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center justify-center text-red-400 hover:bg-red-500/20 transition-all disabled:opacity-50"
                    title="Eliminar"
                  >
                    {deletingId === product.id ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Trash2 size={13} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
