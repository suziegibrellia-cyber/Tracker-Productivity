export const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;
export const STATUSES = ["NOT_STARTED", "IN_PROGRESS", "WAITING", "COMPLETED", "CANCELLED"] as const;
export const PRIORITY_LABEL: Record<string, string> = { LOW: "Low", MEDIUM: "Medium", HIGH: "High", URGENT: "Urgent" };
export const STATUS_LABEL: Record<string, string> = { NOT_STARTED: "Not Started", IN_PROGRESS: "In Progress", WAITING: "Waiting", COMPLETED: "Completed", CANCELLED: "Cancelled" };

const d = (v: unknown) => (v ? new Date(String(v)) : null);
const s = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

// Mengubah body request menjadi data Prisma; hanya field yang dikirim yang diproses.
export function parseTask(b: Record<string, unknown>, partial = false) {
  const data: Record<string, unknown> = {};
  const has = (k: string) => !partial || k in b;
  if (has("title")) { if (!s(b.title)) throw new Error("Title wajib diisi."); data.title = s(b.title); }
  if (has("description")) data.description = s(b.description);
  if (has("category")) data.category = s(b.category);
  if (has("startDate")) data.startDate = d(b.startDate);
  if (has("deadline")) data.deadline = d(b.deadline);
  if (has("estimatedDuration")) data.estimatedDuration = b.estimatedDuration ? Math.max(0, Number(b.estimatedDuration)) : null;
  if (has("projectId")) data.projectId = s(b.projectId);
  if ("priority" in b) { if (!PRIORITIES.includes(b.priority as never)) throw new Error("Priority tidak valid."); data.priority = b.priority; }
  if ("status" in b) {
    if (!STATUSES.includes(b.status as never)) throw new Error("Status tidak valid.");
    data.status = b.status;
    data.completedAt = b.status === "COMPLETED" ? new Date() : null;
  }
  if ("isTopFocus" in b) data.isTopFocus = !!b.isTopFocus;
  return data;
}
