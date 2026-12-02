"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  GripVertical, Pencil, Trash2, Plus, Package, Loader2,
  ChevronUp, ChevronDown, Search, Check,
} from "lucide-react";
import { PageHeader, StatusBadge, btnPrimary, iconBtn, inputClass } from "./ui";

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

type SaveState = "idle" | "saving" | "saved";

export default function ProductList({ initialProducts }: ProductListProps) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category))).sort((a, b) => a.localeCompare(b)),
    [products]
  );

  const filtering = query.trim() !== "" || category !== "all";
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) =>
        (category === "all" || p.category === category) &&
        (!q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
    );
  }, [products, query, category]);

  const stats = [
    { label: "Productos", value: products.length },
    { label: "Publicados", value: products.filter((p) => !p.soon).length },
    { label: "Próximamente", value: products.filter((p) => p.soon).length },
    { label: "Categorías", value: categories.length },
  ];

  // Guardar el orden
  const persistOrder = async (list: Product[]) => {
    setSaveState("saving");
    await fetch("/api/admin/products", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order: list.map((p) => p.id) }),
    });
    setSaveState("saved");
    setTimeout(() => setSaveState("idle"), 1800);
    router.refresh();
  };

  // Arrastrar y soltar (escritorio)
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
  const handleDragEnd = () => {
    setDraggingId(null);
    persistOrder(products);
  };

  // Subir / bajar con botones (móvil y teclado)
  const move = (id: string, dir: -1 | 1) => {
    const from = products.findIndex((p) => p.id === id);
    const to = from + dir;
    if (from === -1 || to < 0 || to >= products.length) return;
    const reordered = [...products];
    [reordered[from], reordered[to]] = [reordered[to], reordered[from]];
    setProducts(reordered);
    persistOrder(reordered);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`¿Eliminar "${name}"? Esta acción no se puede deshacer.`)) return;
    setDeletingId(id);
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setDeletingId(null);
    router.refresh();
  };

  return (
    <>
      <PageHeader
        index="01"
        section="Catálogo"
        title="Productos"
        description="Lo que publiques aquí aparece en la tienda en el mismo orden."
        actions={
          <Link href="/admin/productos/nuevo" id="add-product-btn" className={btnPrimary}>
            <Plus size={16} strokeWidth={2.25} />
            Nuevo producto
          </Link>
        }
      />

      {/* Lectura de cifras */}
      <dl className="grid grid-cols-2 sm:grid-cols-4 border border-neutral-900 rounded-[3px] bg-[#0b0b0b] mb-8">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`px-5 py-4 ${i % 2 === 1 ? "border-l" : ""} ${i >= 2 ? "border-t sm:border-t-0" : ""} ${
              i === 2 ? "sm:border-l" : ""
            } border-neutral-900`}
          >
            <dt className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-neutral-500">{s.label}</dt>
            <dd className="mt-2 font-mono text-[28px] leading-none text-white tabular-nums">
              {String(s.value).padStart(2, "0")}
            </dd>
          </div>
        ))}
      </dl>

      {products.length === 0 ? (
        <div className="border border-dashed border-neutral-800 rounded-[3px] py-20 px-6 text-center">
          <Package size={28} strokeWidth={1.5} className="text-neutral-600 mx-auto mb-4" />
          <p className="text-white font-medium">Todavía no hay productos</p>
          <p className="text-neutral-500 text-sm mt-1 mb-6">Publica el primero y aparecerá en la tienda.</p>
          <Link href="/admin/productos/nuevo" className={btnPrimary}>
            <Plus size={16} /> Agregar producto
          </Link>
        </div>
      ) : (
        <>
          {/* Barra de herramientas */}
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between mb-3">
            <div className="relative xl:w-72">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-600 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por nombre o categoría"
                aria-label="Buscar productos"
                className={`${inputClass} pl-9 py-2 text-sm`}
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 xl:mx-0 xl:px-0" role="group" aria-label="Filtrar por categoría">
              {["all", ...categories].map((c) => {
                const active = category === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    aria-pressed={active}
                    className={`shrink-0 px-3 py-1.5 rounded-[3px] border text-xs transition-colors ${
                      active
                        ? "border-neutral-500 bg-neutral-900 text-white"
                        : "border-neutral-900 text-neutral-500 hover:text-neutral-200 hover:border-neutral-700"
                    }`}
                  >
                    {c === "all" ? "Todas" : c}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tabla */}
          <div className="border border-neutral-900 rounded-[3px] bg-[#0b0b0b] overflow-hidden">
            <div className="hidden xl:grid grid-cols-[28px_36px_48px_minmax(0,1fr)_120px_130px_136px] items-center gap-3 px-3 h-10 border-b border-neutral-900 font-mono text-[10.5px] uppercase tracking-[0.14em] text-neutral-600">
              <span />
              <span>N.º</span>
              <span />
              <span>Producto</span>
              <span>Precio</span>
              <span>Estado</span>
              <span className="flex items-center justify-end gap-1.5 normal-case tracking-normal">
                {saveState === "saving" && (<><Loader2 size={11} className="animate-spin" /> Guardando</>)}
                {saveState === "saved" && (<><Check size={11} className="text-emerald-400" /> Orden guardado</>)}
              </span>
            </div>

            {visible.length === 0 ? (
              <p className="px-5 py-12 text-center text-sm text-neutral-500">
                Ningún producto coincide con el filtro.
              </p>
            ) : (
              <ul>
                {visible.map((product, i) => {
                  const position = products.findIndex((p) => p.id === product.id);
                  return (
                    <li
                      key={product.id}
                      draggable={!filtering}
                      onDragStart={() => setDraggingId(product.id)}
                      onDragOver={(e) => handleDragOver(e, product.id)}
                      onDragEnd={handleDragEnd}
                      style={{ animationDelay: `${Math.min(i, 12) * 25}ms` }}
                      className={`admin-rise group grid grid-cols-[48px_minmax(0,1fr)_auto] xl:grid-cols-[28px_36px_48px_minmax(0,1fr)_120px_130px_136px] items-center gap-3 px-3 py-3 xl:py-2.5 border-b border-neutral-900 last:border-b-0 transition-colors ${
                        draggingId === product.id ? "bg-[#FF8000]/[0.06] outline outline-1 outline-[#FF8000]/40" : "hover:bg-white/[0.02]"
                      }`}
                    >
                      <span
                        className={`hidden xl:flex justify-center text-neutral-700 ${
                          filtering ? "opacity-30" : "cursor-grab active:cursor-grabbing group-hover:text-neutral-400"
                        }`}
                        title={filtering ? "Quita el filtro para reordenar" : "Arrastra para reordenar"}
                        aria-hidden
                      >
                        <GripVertical size={16} />
                      </span>

                      <span className="hidden xl:block font-mono text-xs text-neutral-600 tabular-nums">
                        {String(position + 1).padStart(2, "0")}
                      </span>

                      <div className="relative w-12 h-12 xl:w-11 xl:h-11 bg-black border border-neutral-800 rounded-[2px] overflow-hidden flex items-center justify-center">
                        {product.image ? (
                          <Image src={product.image} alt="" fill sizes="48px" className="object-cover" />
                        ) : (
                          <Package size={16} className="text-neutral-700" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <Link
                          href={`/admin/productos/${product.id}`}
                          className="block text-[15px] text-white font-medium truncate hover:text-[#FF8000] transition-colors"
                        >
                          {product.name}
                        </Link>
                        <p className="text-xs text-neutral-500 truncate mt-0.5">
                          {product.category}
                          {!product.soon && (<span className="xl:hidden"> · <span className="font-mono text-neutral-300">{product.price}</span></span>)}
                        </p>
                        <div className="xl:hidden mt-1.5"><StatusBadge soon={product.soon} /></div>
                      </div>

                      <span className="hidden xl:block font-mono text-sm text-neutral-200 tabular-nums truncate">
                        {product.soon ? <span className="text-neutral-600">—</span> : product.price}
                      </span>

                      <span className="hidden xl:block"><StatusBadge soon={product.soon} /></span>

                      <div className="flex items-center justify-end gap-0.5">
                        <div className="flex flex-col xl:flex-row">
                          <button
                            type="button"
                            onClick={() => move(product.id, -1)}
                            disabled={filtering || position === 0}
                            className={iconBtn}
                            aria-label={`Subir ${product.name}`}
                            title="Subir"
                          >
                            <ChevronUp size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => move(product.id, 1)}
                            disabled={filtering || position === products.length - 1}
                            className={iconBtn}
                            aria-label={`Bajar ${product.name}`}
                            title="Bajar"
                          >
                            <ChevronDown size={15} />
                          </button>
                        </div>
                        <Link
                          href={`/admin/productos/${product.id}`}
                          className={iconBtn}
                          aria-label={`Editar ${product.name}`}
                          title="Editar"
                        >
                          <Pencil size={14} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(product.id, product.name)}
                          disabled={deletingId === product.id}
                          className={`${iconBtn} hover:!text-red-300 hover:!border-red-500/30 hover:!bg-red-500/5`}
                          aria-label={`Eliminar ${product.name}`}
                          title="Eliminar"
                        >
                          {deletingId === product.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <p className="mt-3 font-mono text-[10.5px] text-neutral-600">
            {filtering
              ? `${visible.length} de ${products.length} · quita el filtro para cambiar el orden`
              : "Arrastra las filas o usa las flechas para cambiar el orden en la tienda"}
          </p>
        </>
      )}
    </>
  );
}
