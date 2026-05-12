// Hydration-safe date helpers. Avoid Date.parse + toLocaleDateString
// because those use the runtime's locale/timezone and differ between
// SSR and client.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function parseISO(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.split("-").map((s) => Number(s));
  return { y, m, d };
}

export function fmtDate(iso: string): string {
  const { y, m, d } = parseISO(iso);
  if (!y || !m || !d) return iso;
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

export function fmtDateShort(iso: string): string {
  const { y, m, d } = parseISO(iso);
  if (!y || !m || !d) return iso;
  return `${MONTHS[m - 1]} ${d}`;
}

// Days between today (UTC date only) and an ISO yyyy-mm-dd.
export function daysUntil(iso: string, today = new Date()): number {
  const { y, m, d } = parseISO(iso);
  const target = Date.UTC(y, m - 1, d);
  const now = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  return Math.round((target - now) / 86_400_000);
}
