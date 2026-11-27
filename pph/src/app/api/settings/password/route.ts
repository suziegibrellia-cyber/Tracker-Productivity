import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
export async function POST(req: Request) {
  const { current, next, confirm } = await req.json();
  const auth = await prisma.workspaceAuth.findUnique({ where: { id: 1 } });
  if (!auth) return Response.json({ error: "Password belum diatur." }, { status: 400 });
  if (typeof current !== "string" || !(await bcrypt.compare(current, auth.passwordHash)))
    return Response.json({ error: "Password lama salah." }, { status: 401 });
  if (typeof next !== "string" || next.length < 8) return Response.json({ error: "Password baru minimal 8 karakter." }, { status: 400 });
  if (next !== confirm) return Response.json({ error: "Konfirmasi password tidak cocok." }, { status: 400 });
  if (next === current) return Response.json({ error: "Password baru harus berbeda dari yang lama." }, { status: 400 });
  await prisma.workspaceAuth.update({ where: { id: 1 }, data: { passwordHash: await bcrypt.hash(next, 12), failedAttempts: 0, lockedUntil: null } });
  return Response.json({ ok: true });
}
