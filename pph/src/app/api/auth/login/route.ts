import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";
const MAX = 5, LOCK_MIN = 15;
export async function POST(req: Request) {
  const { password } = await req.json();
  const auth = await prisma.workspaceAuth.findUnique({ where: { id: 1 } });
  if (!auth) return Response.json({ error: "Password belum diatur." }, { status: 400 });
  if (auth.lockedUntil && auth.lockedUntil > new Date()) {
    const m = Math.ceil((auth.lockedUntil.getTime() - Date.now()) / 60000);
    return Response.json({ error: `Terlalu banyak percobaan. Coba lagi dalam ${m} menit.` }, { status: 429 });
  }
  const ok = typeof password === "string" && (await bcrypt.compare(password, auth.passwordHash));
  if (!ok) {
    const attempts = auth.failedAttempts + 1;
    const lock = attempts >= MAX;
    await prisma.workspaceAuth.update({ where: { id: 1 }, data: {
      failedAttempts: lock ? 0 : attempts,
      lockedUntil: lock ? new Date(Date.now() + LOCK_MIN * 60000) : null } });
    return Response.json({ error: lock ? `Terkunci ${LOCK_MIN} menit.` : `Password salah. Sisa percobaan: ${MAX - attempts}` }, { status: 401 });
  }
  await prisma.workspaceAuth.update({ where: { id: 1 }, data: { failedAttempts: 0, lockedUntil: null } });
  await createSession();
  return Response.json({ ok: true });
}
