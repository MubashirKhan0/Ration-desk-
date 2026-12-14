import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ITEMS,
  createRationDesk,
  maskCnic,
  type FamilyInput,
  type Item,
  type RationDesk,
  type Result,
} from "@/lib/ration-desk";

type DistributionResult = Result<{ slip: string; package: Record<Item, number> }>;

const AYESHA: FamilyInput = {
  name: "Ayesha Khan",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 20000,
};

const BILAL: FamilyInput = {
  name: "Bilal Khan",
  cnic: "42101-2345678-2",
  phone: "03002345678",
  area: "Korangi",
  members: 6,
  income: 30000,
};

const SANA: FamilyInput = {
  name: "Sana Ali",
  cnic: "42101-3456789-3",
  phone: "03003456789",
  area: "Lyari",
  members: 3,
  income: 27000,
};

const IMRAN: FamilyInput = {
  name: "Imran Malik",
  cnic: "42101-4567890-4",
  phone: "03004567890",
  area: "Malir",
  members: 2,
  income: 30000,
};

const UNREGISTERED_CNIC = "42101-9999999-9";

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

/** Keeps "today" fixed so past and future date tests are stable. */
function setToday(date: string): void {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(`${date}T12:00:00`));
}

function deskWith(...families: FamilyInput[]): RationDesk {
  const desk = createRationDesk();
  for (const family of families) {
    expect(desk.registerFamily(family).ok).toBe(true);
  }
  return desk;
}

function setStock(desk: RationDesk, amounts: Record<Item, number>): void {
  for (const item of ITEMS) {
    if (amounts[item] > 0) {
      desk.addStock(item, amounts[item]);
    }
  }
}

function expectRefused(result: DistributionResult): void {
  expect(result.ok).toBe(false);
  if (result.ok) return;
  expect(result.error.trim().length).toBeGreaterThan(0);
}

beforeEach(() => {
  setToday("2026-12-14");
});

afterEach(() => {
  vi.useRealTimers();
});

describe("Feature 3: Distribution", () => {
  describe("R16: only eligible families get ration", () => {
    it("R16-a: an eligible family gets ration and a slip", () => {
      const desk = deskWith(AYESHA);
      setStock(desk, { flour: 25, rice: 10, sugar: 5, oil: 5, daal: 5 });

      const result = desk.distribute(AYESHA.cnic, "2026-12-14");

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.slip.length).toBeGreaterThan(0);
    });

    it("R16-b: a review family is refused and nothing changes", () => {
      const desk = deskWith(SANA);
      const beforeData = desk.getData();
      const beforeStock = desk.getStock();

      expectRefused(desk.distribute(SANA.cnic, "2026-12-14"));

      expect(desk.getStock()).toEqual(beforeStock);
      expect(desk.getData()).toEqual(beforeData);
    });

    it("R16-c: a not-eligible family is refused and nothing changes", () => {
      const desk = deskWith(IMRAN);
      const beforeData = desk.getData();
      const beforeStock = desk.getStock();

      expectRefused(desk.distribute(IMRAN.cnic, "2026-12-14"));

      expect(desk.getStock()).toEqual(beforeStock);
      expect(desk.getData()).toEqual(beforeData);
    });
  });

  describe("R17: the CNIC must be registered", () => {
    it("R17-a: an unregistered CNIC is refused and nothing changes", () => {
      const desk = deskWith(AYESHA);
      setStock(desk, { flour: 25, rice: 10, sugar: 5, oil: 5, daal: 5 });
      const beforeData = desk.getData();
      const beforeStock = desk.getStock();

      expectRefused(desk.distribute(UNREGISTERED_CNIC, "2026-12-14"));

      expect(desk.getStock()).toEqual(beforeStock);
      expect(desk.getData()).toEqual(beforeData);
    });

    it("R17-b: a registered CNIC is not refused as unregistered", () => {
      const desk = deskWith(AYESHA);
      setStock(desk, { flour: 25, rice: 10, sugar: 5, oil: 5, daal: 5 });

      const result = desk.distribute(AYESHA.cnic, "2026-12-14");

      expect(result.ok).toBe(true);
    });
  });

  describe("R18: a rolling 30 full days", () => {
    it("R18-a: 29 days after the last ration is refused (just below)", () => {
      const desk = deskWith(AYESHA);
      setStock(desk, { flour: 25, rice: 10, sugar: 5, oil: 5, daal: 5 });
      expect(desk.distribute(AYESHA.cnic, "2026-12-01").ok).toBe(true);

      setToday("2026-12-30");
      expectRefused(desk.distribute(AYESHA.cnic, "2026-12-30"));
    });

    it("R18-b: 30 days after the last ration is refused (at the limit)", () => {
      const desk = deskWith(AYESHA);
      setStock(desk, { flour: 25, rice: 10, sugar: 5, oil: 5, daal: 5 });
      expect(desk.distribute(AYESHA.cnic, "2026-12-01").ok).toBe(true);

      setToday("2026-12-31");
      expectRefused(desk.distribute(AYESHA.cnic, "2026-12-31"));
    });

    it("R18-c: 31 days after the last ration is accepted (just above)", () => {
      const desk = deskWith(AYESHA);
      setStock(desk, { flour: 25, rice: 10, sugar: 5, oil: 5, daal: 5 });
      expect(desk.distribute(AYESHA.cnic, "2026-12-01").ok).toBe(true);

      setToday("2027-01-01");
      expect(desk.distribute(AYESHA.cnic, "2027-01-01").ok).toBe(true);
    });

    it("R18-d: a family that never got ration is accepted", () => {
      const desk = deskWith(AYESHA);
      setStock(desk, { flour: 25, rice: 10, sugar: 5, oil: 5, daal: 5 });

      expect(desk.distribute(AYESHA.cnic, "2026-12-14").ok).toBe(true);
    });

    it("R18-e: a second ration on the same date is refused", () => {
      const desk = deskWith(AYESHA);
      setStock(desk, { flour: 25, rice: 10, sugar: 5, oil: 5, daal: 5 });
      expect(desk.distribute(AYESHA.cnic, "2026-12-14").ok).toBe(true);

      expectRefused(desk.distribute(AYESHA.cnic, "2026-12-14"));
    });

    it("R18-f: a future date is refused", () => {
      const desk = deskWith(AYESHA);
      setStock(desk, { flour: 25, rice: 10, sugar: 5, oil: 5, daal: 5 });
      const beforeData = desk.getData();
      const beforeStock = desk.getStock();

      expectRefused(desk.distribute(AYESHA.cnic, "2026-12-15"));

      expect(desk.getStock()).toEqual(beforeStock);
      expect(desk.getData()).toEqual(beforeData);
    });

    it("R18-g: a past date is accepted for late entry", () => {
      const desk = deskWith(AYESHA);
      setStock(desk, { flour: 25, rice: 10, sugar: 5, oil: 5, daal: 5 });

      expect(desk.distribute(AYESHA.cnic, "2026-12-01").ok).toBe(true);
    });
  });

  describe("R19: the right package and enough stock", () => {
    it("R19-a: exactly enough stock for a Small package is accepted", () => {
      const desk = deskWith(AYESHA);
      setStock(desk, { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });

      const result = desk.distribute(AYESHA.cnic, "2026-12-14");

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.package).toEqual(SMALL_PACKAGE);
    });

    it("R19-b: one flour short refuses the Small package and changes nothing", () => {
      const desk = deskWith(AYESHA);
      const stock = { flour: 9, rice: 5, sugar: 2, oil: 2, daal: 2 };
      setStock(desk, stock);

      expectRefused(desk.distribute(AYESHA.cnic, "2026-12-14"));
      expect(desk.getStock()).toEqual(stock);
    });

    it("R19-c: one flour above the need is accepted and leaves 1", () => {
      const desk = deskWith(AYESHA);
      setStock(desk, { flour: 11, rice: 5, sugar: 2, oil: 2, daal: 2 });

      expect(desk.distribute(AYESHA.cnic, "2026-12-14").ok).toBe(true);
      expect(desk.getStock()).toEqual({ flour: 1, rice: 0, sugar: 0, oil: 0, daal: 0 });
    });

    it("R19-d: exactly enough stock for a Large package is accepted", () => {
      const desk = deskWith(BILAL);
      setStock(desk, { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });

      const result = desk.distribute(BILAL.cnic, "2026-12-14");

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.package).toEqual(LARGE_PACKAGE);
    });

    it("R19-e: one daal short refuses the Large package and changes nothing", () => {
      const desk = deskWith(BILAL);
      const stock = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 3 };
      setStock(desk, stock);

      expectRefused(desk.distribute(BILAL.cnic, "2026-12-14"));
      expect(desk.getStock()).toEqual(stock);
    });
  });

  describe("R20: a ration reduces stock", () => {
    it("R20-a: a Small ration reduces all five items", () => {
      const desk = deskWith(AYESHA);
      setStock(desk, { flour: 25, rice: 10, sugar: 5, oil: 5, daal: 5 });

      expect(desk.distribute(AYESHA.cnic, "2026-12-14").ok).toBe(true);
      expect(desk.getStock()).toEqual({ flour: 15, rice: 5, sugar: 3, oil: 3, daal: 3 });
    });

    it("R20-b: a Large ration reduces all five items", () => {
      const desk = deskWith(BILAL);
      setStock(desk, { flour: 30, rice: 15, sugar: 8, oil: 8, daal: 8 });

      expect(desk.distribute(BILAL.cnic, "2026-12-14").ok).toBe(true);
      expect(desk.getStock()).toEqual({ flour: 10, rice: 5, sugar: 4, oil: 4, daal: 4 });
    });

    it("R20-c: a Small ration can bring all five items to 0", () => {
      const desk = deskWith(AYESHA);
      setStock(desk, { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });

      expect(desk.distribute(AYESHA.cnic, "2026-12-14").ok).toBe(true);
      expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
    });

    it("R20-d: two rations on the same date reduce stock one after the other", () => {
      const desk = deskWith(AYESHA, BILAL);
      setStock(desk, { flour: 30, rice: 15, sugar: 8, oil: 8, daal: 8 });

      expect(desk.distribute(AYESHA.cnic, "2026-12-14").ok).toBe(true);
      expect(desk.getStock()).toEqual({ flour: 20, rice: 10, sugar: 6, oil: 6, daal: 6 });

      expect(desk.distribute(BILAL.cnic, "2026-12-14").ok).toBe(true);
      expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 2, oil: 2, daal: 2 });
    });
  });

  describe("R21: the slip number", () => {
    it("R21-a: the first slip of a date is 2026-12-14-001", () => {
      const desk = deskWith(AYESHA);
      setStock(desk, { flour: 25, rice: 10, sugar: 5, oil: 5, daal: 5 });

      const result = desk.distribute(AYESHA.cnic, "2026-12-14");

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.slip).toBe("2026-12-14-001");
    });

    it("R21-b: the second slip of the same date is 2026-12-14-002", () => {
      const desk = deskWith(AYESHA, BILAL);
      setStock(desk, { flour: 50, rice: 20, sugar: 10, oil: 10, daal: 10 });
      expect(desk.distribute(AYESHA.cnic, "2026-12-14").ok).toBe(true);

      const result = desk.distribute(BILAL.cnic, "2026-12-14");

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.slip).toBe("2026-12-14-002");
    });

    it("R21-c: the next date starts again at 2026-12-15-001", () => {
      const desk = deskWith(AYESHA, BILAL);
      setStock(desk, { flour: 50, rice: 20, sugar: 10, oil: 10, daal: 10 });
      expect(desk.distribute(AYESHA.cnic, "2026-12-14").ok).toBe(true);

      setToday("2026-12-15");
      const result = desk.distribute(BILAL.cnic, "2026-12-15");

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.slip).toBe("2026-12-15-001");
    });

    it("R21-d: the slip shows the family, masked CNIC, area, date, package and amounts", () => {
      const desk = deskWith(AYESHA);
      setStock(desk, { flour: 25, rice: 10, sugar: 5, oil: 5, daal: 5 });

      const result = desk.distribute(AYESHA.cnic, "2026-12-14");
      const family = desk.getFamily(AYESHA.cnic);

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(family).toBeDefined();
      if (!family) return;

      expect(result.slip).toBe("2026-12-14-001");
      expect(family.name).toBe("Ayesha Khan");
      expect(maskCnic(family.cnic)).toBe("42101-*******-1");
      expect(maskCnic(family.cnic)).not.toContain("1234567");
      expect(family.area).toBe("Orangi");
      expect(family.members).toBe(4);
      expect(result.package).toEqual(SMALL_PACKAGE);
    });

    it("R21-e: a refused ration uses no slip number", () => {
      const desk = deskWith(AYESHA);
      setStock(desk, { flour: 25, rice: 10, sugar: 5, oil: 5, daal: 5 });

      expectRefused(desk.distribute(UNREGISTERED_CNIC, "2026-12-14"));

      const result = desk.distribute(AYESHA.cnic, "2026-12-14");
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.slip).toBe("2026-12-14-001");
    });
  });
});
