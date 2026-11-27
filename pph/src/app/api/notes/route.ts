import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export async function GET() { return Response.json(await prisma.note.findMany({ orderBy: { createdAt: "desc" } })); }
export async function POST(req: Request) {
  const { title, content } = await req.json();
  if (typeof content !== "string" || !content.trim()) return Response.json({ error: "Isi catatan wajib diisi." }, { status: 400 });
  const t = typeof title === "string" && title.trim() ? title.trim() : null;
  return Response.json(await prisma.note.create({ data: { title: t, content: content.trim() } }), { status: 201 });
}
