import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";
export async function POST(req: Request) {
  const { password, confirm } = await req.json();
  if (await prisma.workspaceAuth.findUnique({ where: { id: 1 } }))
    return Response.json({ error: "Password sudah diatur." }, { status: 409 });
  if (typeof password !== "string" || password.length < 8)
    return Response.json({ error: "Password minimal 8 karakter." }, { status: 400 });
  if (password !== confirm) return Response.json({ error: "Konfirmasi password tidak cocok." }, { status: 400 });
  await prisma.workspaceAuth.create({ data: { id: 1, passwordHash: await bcrypt.hash(password, 12) } });
  await createSession();
  return Response.json({ ok: true });
}
