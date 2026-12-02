import { cookies } from "next/headers";
import { timingSafeEqual, createHash } from "crypto";
import bcrypt from "bcryptjs";
import { SESSION_COOKIE, SESSION_MAX_AGE, verifySessionToken } from "./session";

// Verifica si la sesión de admin es válida (token firmado y no caducado)
export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}

// Verifica la contraseña.
// - ADMIN_PASSWORD_HASH (recomendado): hash bcrypt de la contraseña.
// - ADMIN_PASSWORD: contraseña en texto plano (comparación en tiempo constante).
// Sin ninguna de las dos, el login queda deshabilitado (no hay contraseña por defecto).
export async function verifyPassword(password: unknown): Promise<boolean> {
  if (typeof password !== "string" || password.length === 0 || password.length > 200) {
    return false;
  }

  const hash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (hash) return bcrypt.compare(password, hash);

  const expected = process.env.ADMIN_PASSWORD?.trim();
  if (!expected) return false;

  // Comparamos los SHA-256 para que ambos buffers tengan la misma longitud
  const a = createHash("sha256").update(password).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export const sessionCookieName = SESSION_COOKIE;
export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  maxAge: SESSION_MAX_AGE,
  path: "/",
};
