"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";
import { inputClass, btnPrimary, Tag } from "../components/ui";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    setLoading(false);

    if (res.ok) {
      router.push("/admin");
    } else {
      setError(
        res.status === 429
          ? "Demasiados intentos. Espera unos minutos e inténtalo de nuevo."
          : "Contraseña incorrecta. Inténtalo de nuevo."
      );
      setPassword("");
    }
  }

  return (
    <div className="admin-canvas min-h-screen grid lg:grid-cols-[1.1fr_1fr]">
      {/* Panel de marca */}
      <section className="relative hidden lg:flex flex-col justify-between border-r border-neutral-900 p-12 overflow-hidden">
        <Tag index="00">Acceso restringido</Tag>
        <div>
          <span className="block font-bauhaus lowercase text-white leading-[0.8] text-[clamp(120px,14vw,220px)]">
            maad
          </span>
          <p className="mt-6 max-w-sm text-neutral-500 text-sm leading-relaxed">
            Panel de control del catálogo. Desde aquí se publican, ordenan y editan los productos de la tienda.
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-6 font-mono text-[10.5px] uppercase tracking-[0.14em]">
          <div><dt className="text-neutral-600">Sesión</dt><dd className="mt-1 text-neutral-300">7 días</dd></div>
          <div><dt className="text-neutral-600">Intentos</dt><dd className="mt-1 text-neutral-300">5 / 15 min</dd></div>
          <div><dt className="text-neutral-600">Origen</dt><dd className="mt-1 text-neutral-300">Ecuador</dd></div>
        </dl>
        {/* Marca de corte decorativa */}
        <span className="absolute top-12 right-12 w-6 h-6 border-t border-r border-[#FF8000]/60" aria-hidden />
        <span className="absolute bottom-12 right-12 w-6 h-6 border-b border-r border-neutral-700" aria-hidden />
      </section>

      {/* Formulario */}
      <section className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <span className="lg:hidden block font-bauhaus lowercase text-white text-6xl mb-10">maad</span>

          <Tag index="01">Panel de administración</Tag>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">Iniciar sesión</h1>
          <p className="mt-2 text-sm text-neutral-500">Ingresa la contraseña de administrador.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label htmlFor="admin-password" className="block text-[12px] font-medium text-neutral-300 mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  autoFocus
                  aria-invalid={!!error}
                  aria-describedby={error ? "login-error" : undefined}
                  className={`${inputClass} pr-11 py-3`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 text-neutral-500 hover:text-white transition-colors"
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <p id="login-error" role="alert" className="text-sm text-red-300 border-l-2 border-red-400/60 pl-3 py-0.5">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !password}
              id="admin-login-btn"
              className={`${btnPrimary} w-full py-3`}
            >
              {loading ? (
                <><Loader2 size={16} className="animate-spin" /> Verificando…</>
              ) : (
                <>Entrar al panel <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <p className="mt-12 font-mono text-[10.5px] uppercase tracking-[0.14em] text-neutral-700">
            MAAD Studio © {new Date().getFullYear()}
          </p>
        </div>
      </section>
    </div>
  );
}
