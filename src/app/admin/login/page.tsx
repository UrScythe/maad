"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Eye, EyeOff, Loader2 } from "lucide-react";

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
    <div className="min-h-screen bg-[#080808] flex items-center justify-center p-4">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#FF8000] rounded-full blur-[200px] opacity-[0.04] pointer-events-none" />

      <div className="w-full max-w-md relative">
        {/* Logo */}
        <div className="text-center mb-10">
          <span className="text-white text-5xl font-bauhaus lowercase tracking-normal">
            maad
          </span>
          <p className="text-neutral-500 text-sm mt-2 font-medium tracking-widest uppercase">
            Panel de Administración
          </p>
        </div>

        {/* Card */}
        <div className="bg-[#111] border border-neutral-800 rounded-3xl p-8 shadow-2xl">
          <div className="flex items-center justify-center w-12 h-12 bg-[#FF8000]/10 rounded-2xl border border-[#FF8000]/20 mb-6 mx-auto">
            <Lock size={22} className="text-[#FF8000]" />
          </div>

          <h1 className="text-xl font-bold text-white text-center mb-1">
            Acceso Seguro
          </h1>
          <p className="text-neutral-500 text-sm text-center mb-8">
            Ingresa tu contraseña de administrador
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Password field */}
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña"
                required
                autoFocus
                className="w-full bg-[#0a0a0a] border border-neutral-800 rounded-2xl px-5 py-4 text-white placeholder-neutral-600 focus:outline-none focus:border-[#FF8000] focus:ring-1 focus:ring-[#FF8000]/30 transition-all duration-200 pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* Error message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || !password}
              id="admin-login-btn"
              className="w-full bg-[#FF8000] text-black font-bold py-4 rounded-2xl hover:bg-[#E67300] transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,128,0,0.2)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Verificando...
                </>
              ) : (
                "Ingresar al Panel"
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-neutral-700 text-xs mt-6">
          MAAD Studio © {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}
