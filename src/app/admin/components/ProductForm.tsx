"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X, Loader2, Save } from "lucide-react";
import { Panel, FieldLabel, inputClass, btnPrimary, btnGhost, iconBtn, Tag } from "./ui";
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
  const [customCategory, setCustomCategory] = useState(
    initialData?.category && !DEFAULT_CATEGORIES.includes(initialData.category) ? initialData.category : ""
  );
  const [error, setError] = useState("");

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

  const handleImagesChange = (images: string[]) => {
    // La portada siempre es la primera foto
    setForm((f) => ({ ...f, images, image: images[0] ?? "" }));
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
    setError("");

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
      setError("No se pudo guardar el producto. Revisa los datos e inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  const submitLabel = mode === "create" ? "Publicar producto" : "Guardar cambios";
  const specCount = form.specs.filter((s) => s.trim()).length;

  return (
    <form onSubmit={handleSubmit} className="pb-24 xl:pb-0">
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
        {/* Columna principal */}
        <div className="space-y-6 min-w-0">
          <Panel letter="A" title="Fotos" hint="La primera foto es la portada en la tienda">
            <ImageUploader images={form.images} onChange={handleImagesChange} />
          </Panel>

          <Panel letter="B" title="Ficha">
            <div className="space-y-5">
              <div>
                <FieldLabel htmlFor="p-name" required>Nombre</FieldLabel>
                <input
                  id="p-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Lámpara cortada a láser"
                  className={inputClass}
                />
              </div>

              <div>
                <FieldLabel required note={form.category || "sin categoría"}>Categoría</FieldLabel>
                <div className="flex flex-wrap gap-1.5 mb-2" role="group" aria-label="Categorías">
                  {DEFAULT_CATEGORIES.map((cat) => {
                    const active = form.category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setCustomCategory("");
                          setForm((f) => ({ ...f, category: cat }));
                        }}
                        className={`px-3 py-1.5 rounded-[3px] border text-xs transition-colors ${
                          active
                            ? "border-[#FF8000] bg-[#FF8000]/10 text-[#ffb366]"
                            : "border-neutral-800 text-neutral-400 hover:border-neutral-600 hover:text-white"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={customCategory}
                  aria-label="Categoría nueva"
                  onChange={(e) => {
                    setCustomCategory(e.target.value);
                    setForm((f) => ({ ...f, category: e.target.value }));
                  }}
                  placeholder="…o escribe una categoría nueva"
                  className={`${inputClass} text-sm`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel htmlFor="p-price" required>Precio</FieldLabel>
                  <input
                    id="p-price"
                    type="text"
                    required
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="$50 o Consultar"
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="p-original" note="opcional">Precio anterior</FieldLabel>
                  <input
                    id="p-original"
                    type="text"
                    value={form.originalPrice}
                    onChange={(e) => setForm((f) => ({ ...f, originalPrice: e.target.value }))}
                    placeholder="$65 — se muestra tachado"
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border border-neutral-900 rounded-[3px] px-4 py-3 bg-black/40">
                <div>
                  <p id="p-soon-label" className="text-sm text-white">Próximamente</p>
                  <p className="text-xs text-neutral-500 mt-0.5">Muestra la etiqueta y oculta el precio</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.soon}
                  aria-labelledby="p-soon-label"
                  onClick={() => setForm((f) => ({ ...f, soon: !f.soon }))}
                  className={`relative shrink-0 w-11 h-6 rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF8000] ${
                    form.soon ? "bg-[#FF8000] border-[#FF8000]" : "bg-neutral-900 border-neutral-700"
                  }`}
                >
                  <span
                    className={`absolute top-[3px] left-[3px] w-4 h-4 rounded-full transition-transform duration-200 ${
                      form.soon ? "translate-x-5 bg-black" : "bg-neutral-400"
                    }`}
                  />
                </button>
              </div>
            </div>
          </Panel>

          <Panel letter="C" title="Descripción">
            <label htmlFor="p-desc" className="sr-only">Descripción</label>
            <textarea
              id="p-desc"
              required
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Materiales, medidas, acabado, para qué sirve…"
              rows={5}
              className={`${inputClass} resize-y leading-relaxed`}
            />
            <p className="mt-1.5 text-right font-mono text-[10.5px] text-neutral-600">
              {form.description.length} caracteres
            </p>
          </Panel>

          <Panel
            letter="D"
            title="Especificaciones"
            hint={`${specCount} definida${specCount === 1 ? "" : "s"}`}
            aside={
              <button
                type="button"
                onClick={addSpec}
                className="inline-flex items-center gap-1 text-xs text-[#FF8000] hover:text-[#ffb366] transition-colors"
              >
                <Plus size={13} /> Añadir
              </button>
            }
          >
            <ol className="space-y-2">
              {form.specs.map((spec, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="w-6 shrink-0 font-mono text-[11px] text-neutral-600 tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <input
                    type="text"
                    value={spec}
                    aria-label={`Especificación ${i + 1}`}
                    onChange={(e) => updateSpec(i, e.target.value)}
                    placeholder="Material: acero al carbono 2 mm"
                    className={`${inputClass} text-sm py-2`}
                  />
                  <button
                    type="button"
                    onClick={() => removeSpec(i)}
                    disabled={form.specs.length <= 1}
                    className={`${iconBtn} hover:!text-red-300`}
                    aria-label={`Quitar especificación ${i + 1}`}
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        {/* Columna lateral: vista previa + publicar */}
        <aside className="space-y-4 xl:sticky xl:top-8">
          <div>
            <Tag>Vista previa en tienda</Tag>
            <div className="mt-3 border border-neutral-900 bg-[#0b0b0b] rounded-[3px] overflow-hidden">
              <div className="relative aspect-square bg-black flex items-center justify-center">
                {form.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={form.image} alt="" className="w-full h-full object-contain p-6" />
                ) : (
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-neutral-700">Sin foto</span>
                )}
                {form.soon ? (
                  <span className="absolute top-3 left-3 bg-white text-black font-mono text-[10px] uppercase tracking-wider px-2 py-1">
                    Próximamente
                  </span>
                ) : form.originalPrice ? (
                  <span className="absolute top-3 left-3 bg-[#FF8000] text-black font-mono text-[10px] uppercase tracking-wider px-2 py-1">
                    Oferta
                  </span>
                ) : null}
              </div>
              <div className="p-4 border-t border-neutral-900">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-600">
                  {form.category || "Categoría"}
                </p>
                <h3 className="mt-1.5 text-white font-medium leading-snug">
                  {form.name || <span className="text-neutral-600">Nombre del producto</span>}
                </h3>
                <p className="mt-1 text-neutral-500 text-sm line-clamp-2">
                  {form.description || "La descripción aparecerá aquí."}
                </p>
                <div className="mt-4 flex items-baseline gap-2 font-mono">
                  {form.soon ? (
                    <span className="text-neutral-500 text-sm">Pronto</span>
                  ) : (
                    <>
                      <span className="text-white">{form.price || "$0"}</span>
                      {form.originalPrice && (
                        <span className="text-neutral-600 line-through text-xs">{form.originalPrice}</span>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {error && (
            <p role="alert" className="border border-red-500/30 bg-red-500/5 text-red-300 text-sm px-3 py-2.5 rounded-[3px]">
              {error}
            </p>
          )}

          {/* Acciones (escritorio) */}
          <div className="hidden xl:flex flex-col gap-2">
            <button type="submit" disabled={saving} id="product-save-btn" className={btnPrimary}>
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {saving ? "Guardando…" : submitLabel}
            </button>
            <button type="button" onClick={() => router.back()} className={btnGhost}>
              Cancelar
            </button>
          </div>
        </aside>
      </div>

      {/* Barra de acciones fija (móvil y tablet) */}
      <div className="xl:hidden fixed bottom-0 inset-x-0 lg:left-60 z-20 border-t border-neutral-900 bg-[#070707]/95 backdrop-blur px-4 py-3 flex gap-2">
        <button type="button" onClick={() => router.back()} className={btnGhost}>
          Cancelar
        </button>
        <button type="submit" disabled={saving} className={`${btnPrimary} flex-1`}>
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {saving ? "Guardando…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
