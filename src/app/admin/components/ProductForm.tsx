"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, X, Loader2, Save, Eye } from "lucide-react";
import ImageUploader from "./ImageUploader";

// Categorías predefinidas
const DEFAULT_CATEGORIES = [
  "Estructuras",
  "Decoración",
  "Tableros deportivos",
  "Accesorios",
  "Rutas 593",
];

interface ProductFormData {
  id?: string;
  name: string;
  category: string;
  description: string;
  price: string;
  originalPrice: string;
  discount: string;
  soon: boolean;
  image: string;
  images: string[];
  specs: string[];
}

interface ProductFormProps {
  initialData?: Partial<ProductFormData>;
  mode: "create" | "edit";
}

export default function ProductForm({ initialData, mode }: ProductFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [customCategory, setCustomCategory] = useState("");

  const [form, setForm] = useState<ProductFormData>({
    name: "",
    category: DEFAULT_CATEGORIES[0],
    description: "",
    price: "",
    originalPrice: "",
    discount: "",
    soon: false,
    image: "",
    images: [],
    specs: [""],
    ...initialData,
  });

  // La imagen principal siempre es la primera de images
  useEffect(() => {
    if (form.images.length > 0) {
      setForm((f) => ({ ...f, image: f.images[0] }));
    }
  }, [form.images]);

  const handleImagesChange = (images: string[]) => {
    setForm((f) => ({ ...f, images, image: images[0] ?? f.image }));
  };

  const addSpec = () => setForm((f) => ({ ...f, specs: [...f.specs, ""] }));
  const removeSpec = (i: number) =>
    setForm((f) => ({ ...f, specs: f.specs.filter((_, idx) => idx !== i) }));
  const updateSpec = (i: number, value: string) =>
    setForm((f) => ({
      ...f,
      specs: f.specs.map((s, idx) => (idx === i ? value : s)),
    }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      ...form,
      specs: form.specs.filter((s) => s.trim()),
      originalPrice: form.originalPrice || undefined,
      discount: form.discount || undefined,
    };

    try {
      if (mode === "create") {
        const res = await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error();
      } else {
        const res = await fetch(`/api/admin/products/${form.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error();
      }
      router.push("/admin");
      router.refresh();
    } catch {
      alert("Error guardando el producto");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Grid de 2 columnas en desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Columna izquierda — Imágenes */}
        <div className="space-y-6">
          <div>
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-3 block">
              Fotos del Producto
            </label>
            <ImageUploader images={form.images} onChange={handleImagesChange} />
          </div>
        </div>

        {/* Columna derecha — Datos */}
        <div className="space-y-5">
          {/* Nombre */}
          <div>
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2 block">
              Nombre del Producto *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Ej: Lámpara Cortada a Láser"
              className="w-full bg-[#0a0a0a] border border-neutral-800 rounded-2xl px-4 py-3.5 text-white placeholder-neutral-600 focus:outline-none focus:border-[#FF8000] focus:ring-1 focus:ring-[#FF8000]/30 transition-all"
            />
          </div>

          {/* Categoría */}
          <div>
            <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2 block">
              Categoría *
            </label>
            <div className="flex gap-2 flex-wrap mb-2">
              {DEFAULT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, category: cat }))}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    form.category === cat
                      ? "bg-[#FF8000] text-black border-[#FF8000]"
                      : "bg-[#111] text-neutral-400 border-neutral-800 hover:border-neutral-600"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={customCategory}
              onChange={(e) => {
                setCustomCategory(e.target.value);
                setForm((f) => ({ ...f, category: e.target.value }));
              }}
              placeholder="O escribe una categoría nueva..."
              className="w-full bg-[#0a0a0a] border border-neutral-800 rounded-2xl px-4 py-3 text-white placeholder-neutral-600 focus:outline-none focus:border-[#FF8000] text-sm transition-all"
            />
          </div>

          {/* Precio */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2 block">
                Precio *
              </label>
              <input
                type="text"
                required
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                placeholder="$50 / Consultar"
                className="w-full bg-[#0a0a0a] border border-neutral-800 rounded-2xl px-4 py-3.5 text-white placeholder-neutral-600 focus:outline-none focus:border-[#FF8000] transition-all"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2 block">
                Precio anterior (tachado)
              </label>
              <input
                type="text"
                value={form.originalPrice}
                onChange={(e) => setForm((f) => ({ ...f, originalPrice: e.target.value }))}
                placeholder="$65 (opcional)"
                className="w-full bg-[#0a0a0a] border border-neutral-800 rounded-2xl px-4 py-3.5 text-white placeholder-neutral-600 focus:outline-none focus:border-[#FF8000] transition-all"
              />
            </div>
          </div>

          {/* Soon toggle */}
          <div className="flex items-center justify-between bg-[#0a0a0a] border border-neutral-800 rounded-2xl px-5 py-4">
            <div>
              <p className="text-white font-semibold text-sm">Próximamente</p>
              <p className="text-neutral-500 text-xs">
                Muestra la etiqueta &quot;Próximamente&quot; y oculta el precio
              </p>
            </div>
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, soon: !f.soon }))}
              className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                form.soon ? "bg-[#FF8000]" : "bg-neutral-700"
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-300 ${
                  form.soon ? "translate-x-6" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Descripción — ancho completo */}
      <div>
        <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2 block">
          Descripción *
        </label>
        <textarea
          required
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          placeholder="Descripción detallada del producto..."
          rows={4}
          className="w-full bg-[#0a0a0a] border border-neutral-800 rounded-2xl px-4 py-3.5 text-white placeholder-neutral-600 focus:outline-none focus:border-[#FF8000] focus:ring-1 focus:ring-[#FF8000]/30 transition-all resize-none"
        />
      </div>

      {/* Especificaciones */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">
            Especificaciones
          </label>
          <button
            type="button"
            onClick={addSpec}
            className="flex items-center gap-1.5 text-[#FF8000] text-xs font-semibold hover:text-[#E67300] transition-colors"
          >
            <Plus size={14} />
            Agregar
          </button>
        </div>
        <div className="space-y-2">
          {form.specs.map((spec, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="text"
                value={spec}
                onChange={(e) => updateSpec(i, e.target.value)}
                placeholder={`Especificación ${i + 1} (ej: Material: Acero)`}
                className="flex-1 bg-[#0a0a0a] border border-neutral-800 rounded-xl px-4 py-3 text-white placeholder-neutral-600 focus:outline-none focus:border-[#FF8000] text-sm transition-all"
              />
              {form.specs.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeSpec(i)}
                  className="w-10 h-10 mt-0.5 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 hover:bg-red-500/20 flex items-center justify-center transition-colors"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Preview Card */}
      {showPreview && form.image && (
        <div className="border border-neutral-800 rounded-3xl p-6 bg-[#0a0a0a]">
          <p className="text-xs font-bold text-neutral-500 uppercase tracking-widest mb-4">
            Vista previa de la tarjeta
          </p>
          <div className="max-w-xs mx-auto bg-[#111] border border-neutral-900 rounded-3xl overflow-hidden">
            <div className="aspect-square bg-[#0a0a0a] flex items-center justify-center p-6 relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.image}
                alt={form.name}
                className="w-full h-full object-contain"
              />
              {form.soon && (
                <span className="absolute top-4 left-4 bg-white text-black text-xs font-bold px-3 py-1 rounded-full uppercase">
                  Próximamente
                </span>
              )}
              {form.originalPrice && !form.soon && (
                <span className="absolute top-4 left-4 bg-[#FF8000] text-black text-xs font-bold px-3 py-1 rounded-full uppercase">
                  Oferta
                </span>
              )}
            </div>
            <div className="p-5">
              <h3 className="text-white font-bold">{form.name || "Nombre del producto"}</h3>
              <p className="text-neutral-400 text-sm line-clamp-2 mt-1">
                {form.description || "Descripción..."}
              </p>
              <div className="mt-4 flex items-center justify-between">
                {form.soon ? (
                  <span className="text-neutral-600 font-bold">Pronto</span>
                ) : (
                  <div>
                    {form.originalPrice && (
                      <span className="text-neutral-500 line-through text-xs block">
                        {form.originalPrice}
                      </span>
                    )}
                    <span className="text-white font-bold">{form.price || "$0"}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          type="button"
          onClick={() => setShowPreview((v) => !v)}
          className="flex items-center justify-center gap-2 px-6 py-3.5 border border-neutral-700 text-white rounded-2xl hover:bg-neutral-800 transition-colors font-semibold text-sm"
        >
          <Eye size={16} />
          {showPreview ? "Ocultar preview" : "Vista previa"}
        </button>

        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center justify-center gap-2 px-6 py-3.5 border border-neutral-800 text-neutral-400 rounded-2xl hover:border-neutral-700 hover:text-white transition-colors font-semibold text-sm"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={saving}
          id="product-save-btn"
          className="flex-1 flex items-center justify-center gap-2 bg-[#FF8000] text-black font-bold py-3.5 px-8 rounded-2xl hover:bg-[#E67300] transition-all duration-300 shadow-[0_0_20px_rgba(255,128,0,0.2)] disabled:opacity-50"
        >
          {saving ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Guardando...
            </>
          ) : (
            <>
              <Save size={16} />
              {mode === "create" ? "Publicar Producto" : "Guardar Cambios"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
