import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { verifyPassword, sessionCookieName, sessionCookieOptions } from "@/lib/auth";
import { createSessionToken } from "@/lib/session";
import { checkLoginRateLimit, registerFailedLogin, resetLoginAttempts } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

function clientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

// POST /api/admin/auth — Login
export async function POST(request: NextRequest) {
  const ip = clientIp(request);
  const limit = checkLoginRateLimit(ip);
  if (!limit.allowed) {
    return Response.json(
      { error: "Demasiados intentos. Espera unos minutos e inténtalo de nuevo." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  let password: unknown;
  try {
    ({ password } = await request.json());
  } catch {
    return Response.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  if (!(await verifyPassword(password))) {
    registerFailedLogin(ip);
    return Response.json({ error: "Contraseña incorrecta" }, { status: 401 });
  }

  resetLoginAttempts(ip);
  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, await createSessionToken(), sessionCookieOptions);

  return Response.json({ ok: true });
}

// DELETE /api/admin/auth — Logout
export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(sessionCookieName);
  return Response.json({ ok: true });
}
