import { prisma } from "@/lib/prisma";
type Ctx = { params: Promise<{ id: string }> };
export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params; const { name } = await req.json();
  if (typeof name !== "string" || !name.trim()) return Response.json({ error: "Nama habit wajib diisi." }, { status: 400 });
  return Response.json(await prisma.habit.update({ where: { id }, data: { name: name.trim() } }));
}
export async function DELETE(_: Request, { params }: Ctx) {
  const { id } = await params;
  await prisma.habit.delete({ where: { id } }).catch(() => null);
  return Response.json({ ok: true });
}
