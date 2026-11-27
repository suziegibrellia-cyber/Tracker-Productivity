import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
export const COOKIE = "pph_session";
const key = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET minimal 32 karakter");
  return new TextEncoder().encode(s);
};
export async function createSession() {
  const token = await new SignJWT({ ok: true }).setProtectedHeader({ alg: "HS256" })
    .setIssuedAt().setExpirationTime("7d").sign(key());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7,
  });
}
export async function destroySession() { (await cookies()).delete(COOKIE); }
export async function verifyToken(token?: string) {
  if (!token) return false;
  try { await jwtVerify(token, key()); return true; } catch { return false; }
}
