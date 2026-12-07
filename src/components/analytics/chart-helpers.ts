import type { TrendPoint } from "./trend-area-chart";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

interface TimestampedAmount {
  createdAt?: string;
  amount?: number;
  totalAmount?: number;
  status?: string;
}

export function buildMonthlyTrendPoints(
  primaryRecords: TimestampedAmount[],
  secondaryRecords: TimestampedAmount[],
  monthCount = 7,
): TrendPoint[] {
  const now = new Date();
  const buckets: {
    key: string;
    label: string;
    primary: number;
    secondary: number;
  }[] = [];

  for (let i = monthCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    buckets.push({
      key,
      label: MONTH_NAMES[d.getMonth()],
      primary: 0,
      secondary: 0,
    });
  }

  const map = new Map(buckets.map((b) => [b.key, b]));

  for (const item of primaryRecords) {
    if (!item.createdAt) continue;
    const d = new Date(item.createdAt);
    if (Number.isNaN(d.getTime())) continue;
    const target = map.get(`${d.getFullYear()}-${d.getMonth()}`);
    if (target) {
      target.primary += Number(item.amount ?? item.totalAmount ?? 1);
    }
  }

  for (const item of secondaryRecords) {
    if (!item.createdAt) continue;
    const d = new Date(item.createdAt);
    if (Number.isNaN(d.getTime())) continue;
    const target = map.get(`${d.getFullYear()}-${d.getMonth()}`);
    if (target) {
      target.secondary += Number(item.amount ?? item.totalAmount ?? 1);
    }
  }

  return buckets.map(({ label, primary, secondary }) => ({
    label,
    primary,
    secondary,
  }));
}

export function extractArray<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as T[];
    if (obj.data && typeof obj.data === "object") {
      const nested = obj.data as Record<string, unknown>;
      if (Array.isArray(nested.data)) return nested.data as T[];
    }
  }
  return [];
}
