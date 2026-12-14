/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

const CNIC_PATTERN = /^\d{5}-\d{7}-\d{1}$/;
const PHONE_PATTERN = /^03\d{9}$/;
const LOW_STOCK_LIMIT = 10;

const SMALL_PACKAGE: Record<Item, number> = {
  flour: 10,
  rice: 5,
  sugar: 2,
  oil: 2,
  daal: 2,
};

const LARGE_PACKAGE: Record<Item, number> = {
  flour: 20,
  rice: 10,
  sugar: 4,
  oil: 4,
  daal: 4,
};

function isArea(value: string): value is Area {
  return (AREAS as readonly string[]).includes(value);
}

function isItem(value: string): value is Item {
  return (ITEMS as readonly string[]).includes(value);
}

function isStatus(value: unknown): value is Status {
  return value === "eligible" || value === "review" || value === "not_eligible";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isFamily(value: unknown): value is Family {
  if (!isRecord(value)) return false;
  return (
    typeof value.name === "string" &&
    typeof value.cnic === "string" &&
    typeof value.phone === "string" &&
    typeof value.area === "string" &&
    typeof value.members === "number" &&
    typeof value.income === "number" &&
    isStatus(value.status)
  );
}

/** Old or broken saved data must not crash the desk. Keep only real families. */
function readSavedFamilies(saved: DeskData): Family[] {
  if (!isRecord(saved) || !Array.isArray(saved.families)) return [];
  return saved.families.filter(isFamily).map((family) => ({ ...family }));
}

function emptyItems(): Record<Item, number> {
  return Object.fromEntries(ITEMS.map((item) => [item, 0])) as Record<Item, number>;
}

/** Old or broken saved stock must not crash or go below 0. Bad values become 0. */
function readSavedStock(saved: DeskData): Record<Item, number> {
  const stock = emptyItems();
  if (!isRecord(saved) || !isRecord(saved.stock)) return stock;
  for (const item of ITEMS) {
    const value = saved.stock[item];
    if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
      stock[item] = value;
    }
  }
  return stock;
}

function emptyAreas(): Record<Area, number> {
  return Object.fromEntries(AREAS.map((area) => [area, 0])) as Record<Area, number>;
}

/** Rs 8,000 or less per person is eligible, up to Rs 12,000 is review. */
function statusFor(income: number, members: number): Status {
  if (income <= 8000 * members) return "eligible";
  if (income <= 12000 * members) return "review";
  return "not_eligible";
}

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  return cnic.replace(/^(\d{5})-\d{7}-(\d{1})$/, "$1-*******-$2");
}

/** The package a family gets: Small for 1–4 members, Large for 5–20 members. */
export function packageFor(members: number): Record<Item, number> {
  return members <= 4 ? { ...SMALL_PACKAGE } : { ...LARGE_PACKAGE };
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const families: Family[] = readSavedFamilies(saved);
  const stock: Record<Item, number> = readSavedStock(saved);

  function findFamily(cnic: string): Family | undefined {
    const wanted = cnic.trim();
    return families.find((family) => family.cnic === wanted);
  }

  return {
    registerFamily(input: FamilyInput): Result<{ status: Status }> {
      if (typeof input.name !== "string") {
        return { ok: false, error: "Family head name must contain valid text." };
      }
      const name = input.name.trim();
      const cnic = input.cnic.trim();
      const phone = input.phone.trim();
      const area = input.area.trim();
      const { members, income } = input;

      if (name.length === 0 || !/[A-Za-z]/.test(name)) {
        return { ok: false, error: "Family head name must contain valid text." };
      }
      if (!CNIC_PATTERN.test(cnic)) {
        return { ok: false, error: "CNIC must look like 42101-1234567-1." };
      }
      if (!PHONE_PATTERN.test(phone)) {
        return { ok: false, error: "Phone must be 11 digits and start with 03." };
      }
      if (!isArea(area)) {
        return { ok: false, error: `Area must be one of: ${AREAS.join(", ")}.` };
      }
      if (!Number.isInteger(members) || members < 1 || members > 20) {
        return { ok: false, error: "Family members must be a whole number from 1 to 20." };
      }
      if (!Number.isInteger(income) || income < 0) {
        return { ok: false, error: "Monthly income must be a whole number of rupees." };
      }
      if (findFamily(cnic)) {
        return { ok: false, error: "This CNIC is already registered." };
      }

      const status = statusFor(income, members);
      families.push({ name, cnic, phone, area, members, income, status });
      return { ok: true, status };
    },

    getFamily(cnic: string): Family | undefined {
      const family = findFamily(cnic);
      return family ? { ...family } : undefined;
    },

    addStock(item: string, quantity: number): Result {
      const wanted = typeof item === "string" ? item.trim() : "";
      if (!isItem(wanted)) {
        return { ok: false, error: `Item must be one of: ${ITEMS.join(", ")}.` };
      }
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return { ok: false, error: "Quantity must be a whole number above 0." };
      }
      stock[wanted] += quantity;
      return { ok: true };
    },

    getStock(): Record<Item, number> {
      return { ...stock };
    },

    getLowStockItems(): Item[] {
      return ITEMS.filter((item) => stock[item] <= LOW_STOCK_LIMIT);
    },

    // Feature 3: distribution is built later.
    distribute(): Result<{ slip: string; package: Record<Item, number> }> {
      return { ok: false, error: "Distribution is not available yet." };
    },

    // Feature 4: the monthly report is built later.
    getMonthlyReport(): MonthlyReport {
      return {
        familiesServed: 0,
        byArea: emptyAreas(),
        stockUsed: emptyItems(),
        notServed: [],
      };
    },

    getData(): DeskData {
      return {
        families: families.map((family) => ({ ...family })),
        stock: { ...stock },
      };
    },
  };
}
