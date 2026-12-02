"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Boxes, PlusSquare, Warehouse, ArrowUpRight, LogOut, Menu, X } from "lucide-react";

const CATALOG_NAV = [
  { href: "/admin", label: "Productos", index: "01", icon: Boxes, match: (p: string) => p === "/admin" || /^\/admin\/productos\/(?!nuevo)/.test(p) },
  { href: "/admin/productos/nuevo", label: "Nuevo producto", index: "02", icon: PlusSquare, match: (p: string) => p === "/admin/productos/nuevo" },
];

const NAV_GROUPS = [
  { title: "Catálogo", items: CATALOG_NAV },
  {
    title: "Operación",
    items: [
      { href: "/admin/inventario", label: "Inventario", index: "03", icon: Warehouse, match: (p: string) => p.startsWith("/admin/inventario") },
    ],
  },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  // Cierra el menú móvil al navegar
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // La pantalla de login no lleva barra lateral
  if (pathname === "/admin/login") return <>{children}</>;

  const handleLogout = async () => {
    setLeaving(true);
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      {/* Marca */}
      <div className="flex items-center justify-between h-16 px-5 border-b border-neutral-900">
        <Link href="/admin" className="flex items-baseline gap-2 group">
          <span className="font-bauhaus lowercase text-[26px] leading-none text-white group-hover:text-[#FF8000] transition-colors">
            maad
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-600">admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="lg:hidden text-neutral-500 hover:text-white p-1"
          aria-label="Cerrar menú"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navegación */}
      <nav className="flex-1 px-3 py-5" aria-label="Panel">
        {NAV_GROUPS.map((group) => (
        <div key={group.title} className="mb-6">
        <p className="px-2 mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-600">{group.title}</p>
        <ul className="space-y-px">
          {group.items.map(({ href, label, index, icon: Icon, match }) => {
            const active = match(pathname);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex items-center gap-3 rounded-[3px] px-2 py-2 text-sm transition-colors ${
                    active
                      ? "bg-neutral-900 text-white"
                      : "text-neutral-400 hover:text-white hover:bg-neutral-900/60"
                  }`}
                >
                  {active && <span className="absolute left-0 top-1.5 bottom-1.5 w-[2px] bg-[#FF8000]" aria-hidden />}
                  <span className={`font-mono text-[10.5px] w-5 ${active ? "text-[#FF8000]" : "text-neutral-600"}`}>{index}</span>
                  <Icon size={15} strokeWidth={1.75} className="shrink-0" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
        </div>
        ))}
      </nav>

      {/* Pie */}
      <div className="border-t border-neutral-900 p-3 space-y-px">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-[3px] px-2 py-2 text-sm text-neutral-400 hover:text-white hover:bg-neutral-900/60 transition-colors"
        >
          Ver sitio público
          <ArrowUpRight size={14} />
        </a>
        <button
          type="button"
          onClick={handleLogout}
          disabled={leaving}
          className="w-full flex items-center justify-between rounded-[3px] px-2 py-2 text-sm text-neutral-400 hover:text-red-300 hover:bg-red-500/5 transition-colors disabled:opacity-50"
        >
          {leaving ? "Cerrando sesión…" : "Cerrar sesión"}
          <LogOut size={14} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="admin-canvas min-h-screen lg:pl-60">
      {/* Barra lateral fija (escritorio) */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-60 border-r border-neutral-900 bg-[#070707] z-30">
        {sidebar}
      </aside>

      {/* Barra superior (móvil) */}
      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between h-14 px-4 border-b border-neutral-900 bg-[#070707]/95 backdrop-blur">
        <Link href="/admin" className="font-bauhaus lowercase text-2xl text-white">maad</Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em] text-neutral-400 hover:text-white px-2 py-1.5"
          aria-label="Abrir menú"
          aria-expanded={open}
        >
          <Menu size={16} />
          Menú
        </button>
      </div>

      {/* Cajón (móvil) */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50">
          <button className="absolute inset-0 bg-black/70" aria-label="Cerrar menú" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[78%] max-w-72 bg-[#070707] border-r border-neutral-900 admin-drawer">
            {sidebar}
          </aside>
        </div>
      )}

      <main className="px-4 sm:px-8 lg:px-12 py-8 lg:py-12 max-w-[1180px]">{children}</main>
    </div>
  );
}
