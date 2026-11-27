import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
export async function GET() {
  const auth = await prisma.workspaceAuth.findUnique({ where: { id: 1 } });
  return Response.json({ configured: !!auth });
}
