import {
  ITEMS,
  maskCnic,
  type Distribution,
  type Item,
  type MonthlyReport,
} from "./ration-desk";

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

/** The month of a date, as YYYY-MM, using local date parts like the desk's today. */
export function currentMonth(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

/** A real month in YYYY-MM form, from 0000-01 to 9999-12. */
export function isRealMonth(month: string): boolean {
  return MONTH_PATTERN.test(month);
}

/** A clear message when the month cannot be reported, or null when it can. */
export function monthError(month: string, now: Date = new Date()): string | null {
  const wanted = typeof month === "string" ? month.trim() : "";
  if (!isRealMonth(wanted)) {
    return "Month must be a real month like 2026-12.";
  }
  if (wanted > currentMonth(now)) {
    return "Month cannot be in the future.";
  }
  return null;
}

/** The name of the downloaded file, for example ration-report-2026-12.csv. */
export function reportFileName(month: string): string {
  return `ration-report-${month}.csv`;
}

export const ITEM_LABELS: Record<Item, string> = {
  flour: "Flour (kg)",
  rice: "Rice (kg)",
  sugar: "Sugar (kg)",
  oil: "Oil (litres)",
  daal: "Daal (kg)",
};

/** Quotes a value that contains a comma, quote or line break. */
function escapeCsv(value: string | number): string {
  const text = String(value);
  if (!/[",\n\r]/.test(text)) return text;
  return `"${text.replace(/"/g, '""')}"`;
}

/** The number at the end of a slip, so older dates sort first and 1000 follows 999. */
function slipSequence(slip: string): number {
  const tail = slip.split("-").pop() ?? "";
  const value = Number(tail);
  return Number.isFinite(value) ? value : 0;
}

/** The month's family rows, oldest date first, then by slip number. */
function orderedRows(rows: Distribution[]): Distribution[] {
  return [...rows].sort(
    (left, right) =>
      left.date.localeCompare(right.date) ||
      slipSequence(left.slip) - slipSequence(right.slip),
  );
}

/** The month's CSV: one row per served family, then the monthly item totals. */
export function reportToCsv(
  month: string,
  report: MonthlyReport,
  rows: Distribution[],
): string {
  const lines = [
    `Month,${month}`,
    `Families served,${report.familiesServed}`,
    "Slip,Date,Family,Masked CNIC,Area,Package,Flour (kg),Rice (kg),Sugar (kg),Oil (litres),Daal (kg)",
    ...orderedRows(rows).map((record) =>
      [
        escapeCsv(record.slip),
        escapeCsv(record.date),
        escapeCsv(record.name),
        escapeCsv(maskCnic(record.cnic)),
        escapeCsv(record.area),
        escapeCsv(record.packageSize),
        ...ITEMS.map((item) => record.package[item]),
      ].join(","),
    ),
    "Item,This month",
    ...ITEMS.map((item) => `${ITEM_LABELS[item]},${report.stockUsed[item]}`),
  ];
  return lines.join("\n");
}
