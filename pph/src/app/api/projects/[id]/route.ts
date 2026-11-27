import { prisma } from "@/lib/prisma";
import { parseProject } from "@/lib/projects";
type Ctx = { params: Promise<{ id: string }> };
export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  try { return Response.json(await prisma.project.update({ where: { id }, data: parseProject(await req.json(), true) as never })); }
  catch (e) { return Response.json({ error: (e as Error).message }, { status: 400 }); }
}
// Menghapus project tidak menghapus task-nya (relasi SetNull).
export async function DELETE(_: Request, { params }: Ctx) {
  const { id } = await params;
  await prisma.project.delete({ where: { id } }).catch(() => null);
  return Response.json({ ok: true });
}
