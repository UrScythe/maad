"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Package, Plus, Minus, SlidersHorizontal, History, Search, X, Loader2,
  ArrowDownLeft, ArrowUpRight, Scale,
} from "lucide-react";
import type { InventoryItem, StockMovement, MovementType } from "@/lib/db";
import { PageHeader, Tag, btnPrimary, btnGhost, iconBtn, inputClass, FieldLabel } from "./ui";

type Level = "ok" | "low" | "out";
type Filter = "all" | "low" | "out";

function levelOf(item: InventoryItem): Level {
  if (item.stock <= 0) return "out";
  if (item.minStock > 0 && item.stock <= item.minStock) return "low";
  return "ok";
}

const LEVEL_STYLE: Record<Level, { label: string; text: string; bar: string }> = {
  ok: { label: "En stock", text: "text-emerald-400/90", bar: "bg-emerald-400/80" },
  low: { label: "Bajo mínimo", text: "text-amber-300/90", bar: "bg-amber-300/90" },
  out: { label: "Agotado", text: "text-red-300/90", bar: "bg-red-400/80" },
};

const TYPE_META: Record<MovementType, { label: string; verb: string; icon: typeof Plus }> = {
  entrada: { label: "Entrada", verb: "Unidades que entran", icon: ArrowDownLeft },
  salida: { label: "Salida", verb: "Unidades que salen", icon: ArrowUpRight },
  ajuste: { label: "Ajuste", verb: "Stock real contado", icon: Scale },
};

function formatDate(iso: string) {
  // SQLite guarda "YYYY-MM-DD HH:MM:SS" en UTC
  const d = new Date(iso.includes("T") ? iso : iso.replace(" ", "T") + "Z");
  return d.toLocaleString("es-EC", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

function LevelBadge({ level }: { level: Level }) {
  const s = LEVEL_STYLE[level];
  return (
    <span className={`inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider ${s.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.bar}`} aria-hidden />
      {s.label}
    </span>
  );
}

function StockGauge({ item }: { item: InventoryItem }) {
  const level = levelOf(item);
  const scale = Math.max(item.minStock * 3, item.stock, 1);
  const pct = Math.min(100, (item.stock / scale) * 100);
  const minPct = item.minStock > 0 ? Math.min(100, (item.minStock / scale) * 100) : null;
  return (
    <div className="relative h-1 w-full bg-neutral-900 rounded-full" aria-hidden>
      <div className={`absolute inset-y-0 left-0 rounded-full ${LEVEL_STYLE[level].bar}`} style={{ width: `${pct}%` }} />
      {minPct !== null && <div className="absolute -top-1 -bottom-1 w-px bg-neutral-500" style={{ left: `${minPct}%` }} />}
    </div>
  );
}

function Delta({ value }: { value: number }) {
  return (
    <span className={`font-mono tabular-nums ${value > 0 ? "text-emerald-400" : value < 0 ? "text-red-300" : "text-neutral-500"}`}>
      {value > 0 ? "+" : value < 0 ? "−" : "±"}
      {Math.abs(value)}
    </span>
  );
}

/* ───────────────────────── Edición en línea (SKU / mínimo) ───────────────────────── */

function InlineEdit({
  value,
  placeholder,
  numeric,
  label,
  onSave,
}: {
  value: string;
  placeholder: string;
  numeric?: boolean;
  label: string;
  onSave: (v: string) => Promise<string | null>; // devuelve error o null
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const commit = async () => {
    if (draft.trim() === value) return setEditing(false);
    setBusy(true);
    const err = await onSave(draft.trim());
    setBusy(false);
    if (err) setError(err);
    else {
      setError(null);
      setEditing(false);
    }
  };

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => { setDraft(value); setEditing(true); }}
        className={`group/edit text-left font-mono text-[13px] rounded-[2px] px-1.5 -mx-1.5 py-0.5 border border-transparent hover:border-neutral-800 transition-colors ${
          value ? "text-neutral-200" : "text-neutral-600"
        }`}
        aria-label={`Editar ${label}`}
        title={`Editar ${label}`}
      >
        {value || placeholder}
      </button>
    );
  }

  return (
    <div>
      <input
        autoFocus
        value={draft}
        inputMode={numeric ? "numeric" : undefined}
        aria-label={label}
        onChange={(e) => setDraft(numeric ? e.target.value.replace(/\D/g, "") : e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") { setEditing(false); setError(null); }
        }}
        disabled={busy}
        className={`${inputClass} font-mono text-[13px] py-1 px-2 ${numeric ? "w-20" : "w-32 uppercase"}`}
      />
      {error && <p className="mt-1 text-[11px] text-red-300 max-w-40">{error}</p>}
    </div>
  );
}

/* ───────────────────────── Diálogo de movimiento ───────────────────────── */

function MovementDialog({
  item,
  initialType,
  onClose,
  onDone,
}: {
  item: InventoryItem;
  initialType: MovementType;
  onClose: () => void;
  onDone: (stock: number, movement: StockMovement) => void;
}) {
  const [type, setType] = useState<MovementType>(initialType);
  const [qty, setQty] = useState(initialType === "ajuste" ? String(item.stock) : "");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const qtyRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    qtyRef.current?.focus();
    qtyRef.current?.select();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, type]);

  const n = qty === "" ? NaN : Number(qty);
  const after = Number.isNaN(n) ? null : type === "entrada" ? item.stock + n : type === "salida" ? item.stock - n : n;
  const invalid =
    after === null || after < 0 || (type !== "ajuste" && n <= 0) || (type === "ajuste" && n === item.stock);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid) return;
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/inventory/movements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: item.id, type, quantity: n, note }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "No se pudo registrar el movimiento");
    onDone(data.stock, {
      id: data.id,
      productId: item.id,
      productName: item.name,
      type,
      quantity: data.delta,
      stockAfter: data.stock,
      note: note.trim() || null,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
      <button className="absolute inset-0 bg-black/75" aria-label="Cerrar" onClick={onClose} />
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mv-title"
        className="admin-drawer relative w-full sm:max-w-md bg-[#0b0b0b] border border-neutral-800 rounded-t-[6px] sm:rounded-[3px] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 px-5 pt-5">
          <div className="min-w-0">
            <Tag index="03">Movimiento de stock</Tag>
            <h2 id="mv-title" className="mt-2 text-lg font-semibold text-white truncate">{item.name}</h2>
            <p className="font-mono text-xs text-neutral-500 mt-0.5">
              {item.sku ?? "sin SKU"} · stock actual {item.stock}
            </p>
          </div>
          <button type="button" onClick={onClose} className={iconBtn} aria-label="Cerrar">
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Tipo */}
          <div className="grid grid-cols-3 border border-neutral-800 rounded-[3px] p-0.5" role="radiogroup" aria-label="Tipo de movimiento">
            {(Object.keys(TYPE_META) as MovementType[]).map((t) => {
              const Icon = TYPE_META[t].icon;
              const active = type === t;
              return (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setType(t);
                    setQty(t === "ajuste" ? String(item.stock) : "");
                    setError("");
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2 text-xs rounded-[2px] transition-colors ${
                    active ? "bg-neutral-800 text-white" : "text-neutral-500 hover:text-neutral-200"
                  }`}
                >
                  <Icon size={13} />
                  {TYPE_META[t].label}
                </button>
              );
            })}
          </div>

          {/* Cantidad */}
          <div>
            <FieldLabel htmlFor="mv-qty" required>{TYPE_META[type].verb}</FieldLabel>
            <input
              ref={qtyRef}
              id="mv-qty"
              inputMode="numeric"
              value={qty}
              onChange={(e) => setQty(e.target.value.replace(/\D/g, "").slice(0, 7))}
              placeholder="0"
              className={`${inputClass} font-mono text-2xl py-3 tabular-nums`}
            />
          </div>

          {/* Resultado */}
          <div className="flex items-center justify-between border-y border-neutral-900 py-3 font-mono text-sm">
            <span className="text-neutral-500 text-xs uppercase tracking-[0.14em]">Stock resultante</span>
            <span className="tabular-nums">
              <span className="text-neutral-500">{item.stock}</span>
              <span className="text-neutral-700 mx-2">→</span>
              <span className={after !== null && after < 0 ? "text-red-300" : "text-white text-lg"}>
                {after ?? "—"}
              </span>
            </span>
          </div>

          {/* Nota */}
          <div>
            <FieldLabel htmlFor="mv-note" note="opcional">Nota</FieldLabel>
            <input
              id="mv-note"
              value={note}
              maxLength={300}
              onChange={(e) => setNote(e.target.value)}
              placeholder={type === "entrada" ? "Lote fabricado, compra…" : type === "salida" ? "Venta a cliente, pedido…" : "Conteo físico, merma…"}
              className={`${inputClass} text-sm`}
            />
          </div>

          {after !== null && after < 0 && (
            <p className="text-sm text-red-300 border-l-2 border-red-400/60 pl-3">
              No puedes sacar más de {item.stock} unidad{item.stock === 1 ? "" : "es"}.
            </p>
          )}
          {error && <p role="alert" className="text-sm text-red-300 border-l-2 border-red-400/60 pl-3">{error}</p>}
        </div>

        <div className="flex gap-2 px-5 pb-5">
          <button type="button" onClick={onClose} className={btnGhost}>Cancelar</button>
          <button type="submit" disabled={invalid || busy} className={`${btnPrimary} flex-1`}>
            {busy ? <Loader2 size={15} className="animate-spin" /> : null}
            Registrar {TYPE_META[type].label.toLowerCase()}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ───────────────────────── Historial por producto ───────────────────────── */

function HistoryDrawer({ item, onClose }: { item: InventoryItem; onClose: () => void }) {
  const [rows, setRows] = useState<StockMovement[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`/api/admin/inventory/movements?productId=${encodeURIComponent(item.id)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => alive && setRows(d))
      .catch(() => alive && setError(true));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      alive = false;
      window.removeEventListener("keydown", onKey);
    };
  }, [item.id, item.stock, onClose]);

  return (
    <div className="fixed inset-0 z-50">
      <button className="absolute inset-0 bg-black/70" aria-label="Cerrar historial" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="hist-title"
        className="absolute inset-y-0 right-0 w-full sm:w-[420px] bg-[#0a0a0a] border-l border-neutral-800 flex flex-col"
        style={{ animation: "admin-rise 220ms cubic-bezier(0.16,1,0.3,1)" }}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-5 border-b border-neutral-900">
          <div className="min-w-0">
            <Tag>Historial</Tag>
            <h2 id="hist-title" className="mt-2 text-lg font-semibold text-white truncate">{item.name}</h2>
            <p className="font-mono text-xs text-neutral-500 mt-0.5">{item.sku ?? "sin SKU"} · stock {item.stock}</p>
          </div>
          <button type="button" onClick={onClose} className={iconBtn} aria-label="Cerrar">
            <X size={16} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {error ? (
            <p className="p-5 text-sm text-red-300">No se pudo cargar el historial.</p>
          ) : rows === null ? (
            <p className="p-5 text-sm text-neutral-500 flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> Cargando…</p>
          ) : rows.length === 0 ? (
            <p className="p-5 text-sm text-neutral-500">Aún no hay movimientos para este producto.</p>
          ) : (
            <ol className="relative px-5 py-4">
              <span className="absolute left-[27px] top-6 bottom-6 w-px bg-neutral-900" aria-hidden />
              {rows.map((m) => {
                const Icon = TYPE_META[m.type].icon;
                return (
                  <li key={m.id} className="relative flex gap-4 py-3">
                    <span className="relative z-10 mt-0.5 w-4 h-4 flex items-center justify-center bg-[#0a0a0a] text-neutral-500">
                      <Icon size={13} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-sm text-white">{TYPE_META[m.type].label}</span>
                        <Delta value={m.quantity} />
                      </div>
                      <div className="flex items-baseline justify-between gap-3 mt-0.5">
                        <span className="text-xs text-neutral-500 truncate">{m.note ?? "—"}</span>
                        <span className="font-mono text-[11px] text-neutral-600 shrink-0">= {m.stockAfter}</span>
                      </div>
                      <p className="font-mono text-[10.5px] text-neutral-700 mt-1">{formatDate(m.createdAt)}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </aside>
    </div>
  );
}

/* ───────────────────────── Tablero principal ───────────────────────── */

export default function InventoryBoard({
  initialItems,
  initialMovements,
}: {
  initialItems: InventoryItem[];
  initialMovements: StockMovement[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [recent, setRecent] = useState(initialMovements);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState<{ id: string; type: MovementType } | null>(null);
  const [historyId, setHistoryId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c = { units: 0, low: 0, out: 0, noSku: 0 };
    for (const it of items) {
      c.units += it.stock;
      const l = levelOf(it);
      if (l === "low") c.low++;
      if (l === "out") c.out++;
      if (!it.sku) c.noSku++;
    }
    return c;
  }, [items]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      const l = levelOf(it);
      if (filter === "low" && l !== "low") return false;
      if (filter === "out" && l !== "out") return false;
      if (!q) return true;
      return it.name.toLowerCase().includes(q) || (it.sku ?? "").toLowerCase().includes(q) || it.category.toLowerCase().includes(q);
    });
  }, [items, filter, query]);

  const patch = async (id: string, body: Record<string, unknown>): Promise<string | null> => {
    const res = await fetch(`/api/admin/inventory/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) return (await res.json().catch(() => ({}))).error ?? "No se pudo guardar";
    setItems((prev) =>
      prev.map((it) =>
        it.id !== id
          ? it
          : {
              ...it,
              ...("sku" in body ? { sku: (body.sku as string)?.toUpperCase() || null } : {}),
              ...("minStock" in body ? { minStock: body.minStock as number } : {}),
            }
      )
    );
    return null;
  };

  const closeDialog = useCallback(() => setDialog(null), []);
  const closeHistory = useCallback(() => setHistoryId(null), []);

  const dialogItem = dialog ? items.find((i) => i.id === dialog.id) : null;
  const historyItem = historyId ? items.find((i) => i.id === historyId) : null;

  const stats = [
    { label: "Unidades en stock", value: counts.units, tone: "text-white" },
    { label: "Bajo mínimo", value: counts.low, tone: counts.low ? "text-amber-300" : "text-white" },
    { label: "Agotados", value: counts.out, tone: counts.out ? "text-red-300" : "text-white" },
    { label: "Sin SKU", value: counts.noSku, tone: "text-white" },
  ];

  return (
    <>
      <PageHeader
        index="03"
        section="Operación"
        title="Inventario"
        description="Registra entradas, salidas y ajustes. Cada movimiento queda en el historial."
      />

      <dl className="grid grid-cols-2 sm:grid-cols-4 border border-neutral-900 rounded-[3px] bg-[#0b0b0b] mb-8">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`px-5 py-4 border-neutral-900 ${i % 2 === 1 ? "border-l" : ""} ${i >= 2 ? "border-t sm:border-t-0" : ""} ${i === 2 ? "sm:border-l" : ""}`}
          >
            <dt className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-neutral-500">{s.label}</dt>
            <dd className={`mt-2 font-mono text-[28px] leading-none tabular-nums ${s.tone}`}>
              {String(s.value).padStart(2, "0")}
            </dd>
          </div>
        ))}
      </dl>

      {items.length === 0 ? (
        <div className="border border-dashed border-neutral-800 rounded-[3px] py-20 px-6 text-center">
          <Package size={28} strokeWidth={1.5} className="text-neutral-600 mx-auto mb-4" />
          <p className="text-white font-medium">No hay productos en el catálogo</p>
          <p className="text-neutral-500 text-sm mt-1">Crea un producto para empezar a llevar su stock.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 2xl:grid-cols-[minmax(0,1fr)_300px] gap-8 items-start">
          <div className="min-w-0">
            {/* Herramientas */}
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between mb-3">
              <div className="relative xl:w-72">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-600 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar por nombre o SKU"
                  aria-label="Buscar en inventario"
                  className={`${inputClass} pl-9 py-2 text-sm`}
                />
              </div>
              <div className="flex gap-1.5" role="group" aria-label="Filtrar por estado">
                {([
                  ["all", "Todos", items.length],
                  ["low", "Bajo mínimo", counts.low],
                  ["out", "Agotados", counts.out],
                ] as [Filter, string, number][]).map(([key, label, n]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={filter === key}
                    onClick={() => setFilter(key)}
                    className={`px-3 py-1.5 rounded-[3px] border text-xs transition-colors ${
                      filter === key
                        ? "border-neutral-500 bg-neutral-900 text-white"
                        : "border-neutral-900 text-neutral-500 hover:text-neutral-200 hover:border-neutral-700"
                    }`}
                  >
                    {label} <span className="font-mono text-neutral-500 ml-1">{n}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tabla */}
            <div className="border border-neutral-900 rounded-[3px] bg-[#0b0b0b] overflow-hidden">
              <div className="hidden xl:grid grid-cols-[44px_minmax(0,1fr)_130px_150px_80px_110px_172px] items-center gap-4 px-4 h-10 border-b border-neutral-900 font-mono text-[10.5px] uppercase tracking-[0.14em] text-neutral-600">
                <span />
                <span>Producto</span>
                <span>SKU</span>
                <span>Stock</span>
                <span>Mínimo</span>
                <span>Estado</span>
                <span className="text-right">Movimiento</span>
              </div>

              {visible.length === 0 ? (
                <p className="px-5 py-12 text-center text-sm text-neutral-500">Ningún producto coincide con el filtro.</p>
              ) : (
                <ul>
                  {visible.map((it, i) => {
                    const level = levelOf(it);
                    return (
                      <li
                        key={it.id}
                        style={{ animationDelay: `${Math.min(i, 12) * 25}ms` }}
                        className="admin-rise grid grid-cols-[44px_minmax(0,1fr)] xl:grid-cols-[44px_minmax(0,1fr)_130px_150px_80px_110px_172px] items-center gap-x-4 gap-y-3 px-4 py-3 border-b border-neutral-900 last:border-b-0 hover:bg-white/[0.02] transition-colors"
                      >
                        <div className="relative w-11 h-11 bg-black border border-neutral-800 rounded-[2px] overflow-hidden flex items-center justify-center">
                          {it.image ? <Image src={it.image} alt="" fill sizes="44px" className="object-cover" /> : <Package size={15} className="text-neutral-700" />}
                        </div>

                        <div className="min-w-0">
                          <p className="text-[15px] text-white font-medium truncate">{it.name}</p>
                          <p className="text-xs text-neutral-500 truncate mt-0.5">{it.category}</p>
                        </div>

                        {/* Bloque de datos: en móvil ocupa toda la fila */}
                        <div className="col-span-2 xl:col-span-1 flex xl:block items-center justify-between gap-3">
                          <span className="xl:hidden font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-600">SKU</span>
                          <InlineEdit
                            label={`SKU de ${it.name}`}
                            value={it.sku ?? ""}
                            placeholder="+ asignar"
                            onSave={(v) => patch(it.id, { sku: v || null })}
                          />
                        </div>

                        <div className="col-span-2 xl:col-span-1">
                          <div className="flex items-baseline justify-between xl:justify-start gap-2 mb-1.5">
                            <span className="xl:hidden font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-600">Stock</span>
                            <span className="font-mono text-xl leading-none text-white tabular-nums">{it.stock}</span>
                          </div>
                          <StockGauge item={it} />
                        </div>

                        <div className="col-span-2 xl:col-span-1 flex xl:block items-center justify-between gap-3">
                          <span className="xl:hidden font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-600">Mínimo</span>
                          <InlineEdit
                            label={`stock mínimo de ${it.name}`}
                            value={String(it.minStock)}
                            placeholder="0"
                            numeric
                            onSave={(v) => patch(it.id, { minStock: Number(v || 0) })}
                          />
                        </div>

                        <div className="col-span-2 xl:col-span-1 flex xl:block items-center justify-between">
                          <span className="xl:hidden font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-600">Estado</span>
                          <LevelBadge level={level} />
                        </div>

                        <div className="col-span-2 xl:col-span-1 flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setDialog({ id: it.id, type: "entrada" })}
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-[3px] border border-neutral-800 text-xs text-neutral-300 hover:border-emerald-400/50 hover:text-emerald-300 transition-colors"
                            aria-label={`Registrar entrada de ${it.name}`}
                          >
                            <Plus size={13} /> Entrada
                          </button>
                          <button
                            type="button"
                            onClick={() => setDialog({ id: it.id, type: "salida" })}
                            disabled={it.stock === 0}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-[3px] border border-neutral-800 text-neutral-300 hover:border-red-400/50 hover:text-red-300 transition-colors disabled:opacity-30 disabled:pointer-events-none"
                            aria-label={`Registrar salida de ${it.name}`}
                            title="Salida"
                          >
                            <Minus size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDialog({ id: it.id, type: "ajuste" })}
                            className={iconBtn}
                            aria-label={`Ajustar stock de ${it.name}`}
                            title="Ajustar al conteo real"
                          >
                            <SlidersHorizontal size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setHistoryId(it.id)}
                            className={iconBtn}
                            aria-label={`Ver historial de ${it.name}`}
                            title="Historial"
                          >
                            <History size={14} />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <p className="mt-3 font-mono text-[10.5px] text-neutral-600">
              Haz clic en el SKU o el mínimo para editarlos · la línea gris de la barra marca el stock mínimo
            </p>
          </div>

          {/* Últimos movimientos */}
          <section className="2xl:sticky 2xl:top-8">
            <Tag>Últimos movimientos</Tag>
            <div className="mt-3 border border-neutral-900 rounded-[3px] bg-[#0b0b0b]">
              {recent.length === 0 ? (
                <p className="px-4 py-8 text-sm text-neutral-500 text-center">Todavía no hay movimientos.</p>
              ) : (
                <ul className="divide-y divide-neutral-900">
                  {recent.slice(0, 15).map((m) => (
                    <li key={m.id} className="px-4 py-3 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm text-neutral-200 truncate">{m.productName ?? "Producto eliminado"}</p>
                        <p className="text-xs text-neutral-500 truncate mt-0.5">
                          {TYPE_META[m.type].label}
                          {m.note ? ` · ${m.note}` : ""}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <Delta value={m.quantity} />
                        <p className="font-mono text-[10.5px] text-neutral-600 mt-0.5">{formatDate(m.createdAt)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      )}

      {dialog && dialogItem && (
        <MovementDialog
          key={`${dialog.id}-${dialog.type}`}
          item={dialogItem}
          initialType={dialog.type}
          onClose={closeDialog}
          onDone={(stock, movement) => {
            setItems((prev) => prev.map((it) => (it.id === movement.productId ? { ...it, stock } : it)));
            setRecent((prev) => [movement, ...prev].slice(0, 15));
            setDialog(null);
            router.refresh();
          }}
        />
      )}

      {historyItem && <HistoryDrawer item={historyItem} onClose={closeHistory} />}
    </>
  );
}
