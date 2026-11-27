export const PROJECT_STATUSES = ["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED", "CANCELLED"] as const;
export const PROJECT_LABEL: Record<string, string> = { PLANNING: "Planning", ACTIVE: "Active", ON_HOLD: "On Hold", COMPLETED: "Completed", CANCELLED: "Cancelled" };
const s = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const money = (v: unknown, label: string) => { const n = Number(v ?? 0); if (!(n >= 0)) throw new Error(`${label} tidak valid.`); return n; };
export function parseProject(b: Record<string, unknown>, partial = false) {
  const data: Record<string, unknown> = {}; const has = (k: string) => !partial || k in b;
  if (has("name")) { if (!s(b.name)) throw new Error("Nama project wajib diisi."); data.name = s(b.name); }
  if (has("objective")) data.objective = s(b.objective);
  if (has("category")) data.category = s(b.category);
  if (has("deadline")) data.deadline = b.deadline ? new Date(String(b.deadline)) : null;
  if (has("status")) { if (!PROJECT_STATUSES.includes(b.status as never)) throw new Error("Status tidak valid."); data.status = b.status; }
  if (has("estimatedBudget")) data.estimatedBudget = money(b.estimatedBudget, "Estimated budget");
  if (has("actualBudget")) data.actualBudget = money(b.actualBudget, "Actual budget");
  return data;
}
// Progres = task Completed / semua task (task Cancelled tidak dihitung).
export function progress(tasks: { status: string }[]) {
  const valid = tasks.filter(t => t.status !== "CANCELLED");
  return valid.length ? Math.round((valid.filter(t => t.status === "COMPLETED").length / valid.length) * 100) : 0;
}
