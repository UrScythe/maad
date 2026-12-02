// Piezas visuales compartidas del panel admin.
// Dirección: "hoja técnica de taller" — líneas finas, esquinas rectas,
// etiquetas monoespaciadas con índice y el naranja MAAD solo para acciones.

export const inputClass =
  "w-full bg-[#0b0b0b] border border-neutral-800 rounded-[3px] px-3.5 py-2.5 text-[15px] text-white " +
  "placeholder:text-neutral-600 transition-colors duration-150 " +
  "hover:border-neutral-700 focus:outline-none focus:border-[#FF8000] focus:bg-black";

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 bg-[#FF8000] text-black font-semibold text-sm " +
  "px-4 py-2.5 rounded-[3px] hover:bg-[#ff9326] active:translate-y-px transition-colors " +
  "disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF8000]";

export const btnGhost =
  "inline-flex items-center justify-center gap-2 border border-neutral-800 text-neutral-300 text-sm font-medium " +
  "px-4 py-2.5 rounded-[3px] hover:border-neutral-600 hover:text-white active:translate-y-px transition-colors " +
  "disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-400";

export const iconBtn =
  "inline-flex items-center justify-center w-8 h-8 rounded-[3px] border border-transparent text-neutral-500 " +
  "hover:text-white hover:border-neutral-700 hover:bg-neutral-900 transition-colors " +
  "disabled:opacity-30 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-neutral-400";

/** Etiqueta técnica: "01 — CATÁLOGO" */
export function Tag({ index, children }: { index?: string; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-neutral-500">
      {index && <span className="text-[#FF8000]">{index}</span>}
      {index && <span className="h-px w-4 bg-neutral-700" aria-hidden />}
      {children}
    </span>
  );
}

export function PageHeader({
  index,
  section,
  title,
  description,
  actions,
}: {
  index: string;
  section: string;
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between border-b border-neutral-900 pb-6 mb-8">
      <div className="min-w-0">
        <Tag index={index}>{section}</Tag>
        <h1 className="mt-3 text-[28px] sm:text-[34px] leading-none font-semibold tracking-tight text-white">
          {title}
        </h1>
        {description && (
          <p className="mt-3 text-sm text-neutral-500 max-w-xl line-clamp-2 break-words">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2 shrink-0">{actions}</div>}
    </header>
  );
}

/** Panel numerado para agrupar campos de un formulario */
export function Panel({
  letter,
  title,
  hint,
  aside,
  children,
}: {
  letter: string;
  title: string;
  hint?: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="border border-neutral-900 bg-[#0d0d0d] rounded-[3px]">
      <div className="flex items-center justify-between gap-4 border-b border-neutral-900 px-5 py-3">
        <div className="flex items-baseline gap-3 min-w-0">
          <span className="font-mono text-[11px] text-[#FF8000]">{letter}</span>
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-neutral-200">{title}</h2>
          {hint && <span className="hidden md:inline text-xs text-neutral-600 truncate">{hint}</span>}
        </div>
        {aside}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function FieldLabel({
  htmlFor,
  children,
  required,
  note,
}: {
  htmlFor?: string;
  children: React.ReactNode;
  required?: boolean;
  note?: string;
}) {
  return (
    <label htmlFor={htmlFor} className="flex items-baseline justify-between gap-3 mb-1.5">
      <span className="text-[12px] font-medium text-neutral-300">
        {children}
        {required && <span className="text-[#FF8000] ml-0.5">*</span>}
      </span>
      {note && <span className="font-mono text-[10.5px] text-neutral-600">{note}</span>}
    </label>
  );
}

export function StatusBadge({ soon }: { soon: boolean }) {
  return soon ? (
    <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-amber-300/90">
      <span className="w-1.5 h-1.5 rounded-full border border-amber-300/90" aria-hidden />
      Próximamente
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-emerald-400/90">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/90" aria-hidden />
      Publicado
    </span>
  );
}
