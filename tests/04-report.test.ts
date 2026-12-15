import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  AREAS,
  ITEMS,
  createRationDesk,
  maskCnic,
  type FamilyInput,
  type Item,
  type MonthlyReport,
  type RationDesk,
} from "@/lib/ration-desk";
import { reportFileName, reportToCsv } from "@/lib/report";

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

const FARAH: FamilyInput = {
  name: "Farah Bibi",
  cnic: "42101-5678901-5",
  phone: "03005678901",
  area: "Naya Nazimabad",
  members: 2,
  income: 16000,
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

const NADIA: FamilyInput = {
  name: "Nadia Hussain",
  cnic: "42101-6789012-6",
  phone: "03006789012",
  area: "Naya Nazimabad",
  members: 1,
  income: 8001,
};

const USMAN: FamilyInput = {
  name: "Usman Tariq",
  cnic: "42101-7890123-7",
  phone: "03007890123",
  area: "Malir",
  members: 3,
  income: 21000,
};

const STOCK: Record<Item, number> = {
  flour: 100,
  rice: 50,
  sugar: 20,
  oil: 20,
  daal: 20,
};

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

/** Keeps "today" fixed so past and future month tests are stable. */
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

function stockUp(desk: RationDesk, amounts: Record<Item, number> = STOCK): void {
  for (const item of ITEMS) {
    if (amounts[item] > 0) {
      expect(desk.addStock(item, amounts[item]).ok).toBe(true);
    }
  }
}

function give(desk: RationDesk, cnic: string, date: string): void {
  expect(desk.distribute(cnic, date).ok).toBe(true);
}

function expectEmptyReport(report: MonthlyReport): void {
  expect(report.familiesServed).toBe(0);
  for (const area of AREAS) {
    expect(report.byArea[area]).toBe(0);
  }
  for (const item of ITEMS) {
    expect(report.stockUsed[item]).toBe(0);
  }
  expect(report.notServed).toEqual([]);
}

beforeEach(() => {
  setToday("2027-02-01");
});

afterEach(() => {
  vi.useRealTimers();
});

describe("Feature 4: Monthly report", () => {
  describe("R22: how many families got ration in the month", () => {
    it("R22-a: a November ration is outside the December report", () => {
      const desk = deskWith(AYESHA, FARAH);
      stockUp(desk);
      give(desk, FARAH.cnic, "2026-11-30");
      give(desk, AYESHA.cnic, "2026-12-01");

      expect(desk.getMonthlyReport("2026-11").familiesServed).toBe(1);
      expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(1);
    });

    it("R22-b: December 1 and December 31 are both counted", () => {
      const desk = deskWith(AYESHA, BILAL);
      stockUp(desk);
      give(desk, AYESHA.cnic, "2026-12-01");
      give(desk, BILAL.cnic, "2026-12-31");

      expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(2);
    });

    it("R22-c: a January 1 ration is outside the December report", () => {
      const desk = deskWith(BILAL, USMAN);
      stockUp(desk);
      give(desk, BILAL.cnic, "2026-12-31");
      give(desk, USMAN.cnic, "2027-01-01");

      expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(1);
      expect(desk.getMonthlyReport("2027-01").familiesServed).toBe(1);
    });

    it("R22-d: a month with no ration shows 0 families", () => {
      const desk = deskWith(AYESHA);

      expect(desk.getMonthlyReport("2026-11").familiesServed).toBe(0);
    });

    it("R22-e: one family with one slip counts once", () => {
      const desk = deskWith(AYESHA);
      stockUp(desk);
      give(desk, AYESHA.cnic, "2026-12-01");

      expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(1);
    });

    it("R22-f: the current month is 2026-12 and shows today's ration", () => {
      setToday("2026-12-15");
      const desk = deskWith(AYESHA);
      stockUp(desk);
      give(desk, AYESHA.cnic, "2026-12-15");

      const now = new Date();
      const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

      expect(month).toBe("2026-12");
      expect(desk.getMonthlyReport(month).familiesServed).toBe(1);
    });

    it("R22-g: the malformed month 2026-13 is refused", () => {
      const desk = deskWith(AYESHA, FARAH);
      stockUp(desk);
      give(desk, AYESHA.cnic, "2026-12-01");

      const report = desk.getMonthlyReport("2026-13");

      expect(report.familiesServed).toBe(0);
    });

    it("R22-h: the future month 2027-01 is refused", () => {
      setToday("2026-12-15");
      const desk = deskWith(AYESHA);
      stockUp(desk);

      const report = desk.getMonthlyReport("2027-01");

      expect(report.familiesServed).toBe(0);
    });

    it("R22-i: a malformed month gives the empty report", () => {
      const desk = deskWith(AYESHA, FARAH);
      stockUp(desk);
      give(desk, AYESHA.cnic, "2026-12-01");

      expectEmptyReport(desk.getMonthlyReport("2026-13"));
    });
  });

  describe("R23: families served in each area", () => {
    it("R23-a: all five areas are shown, including zeros", () => {
      const desk = deskWith(AYESHA, BILAL);
      stockUp(desk);
      give(desk, AYESHA.cnic, "2026-12-01");
      give(desk, BILAL.cnic, "2026-12-10");

      expect(desk.getMonthlyReport("2026-12").byArea).toEqual({
        "Naya Nazimabad": 0,
        Orangi: 1,
        Korangi: 1,
        Lyari: 0,
        Malir: 0,
      });
    });

    it("R23-b: one area has 1 and the other four have 0", () => {
      const desk = deskWith(FARAH);
      stockUp(desk);
      give(desk, FARAH.cnic, "2026-12-05");

      expect(desk.getMonthlyReport("2026-12").byArea).toEqual({
        "Naya Nazimabad": 1,
        Orangi: 0,
        Korangi: 0,
        Lyari: 0,
        Malir: 0,
      });
    });

    it("R23-c: an empty month shows every area 0", () => {
      const desk = deskWith(AYESHA);

      for (const area of AREAS) {
        expect(desk.getMonthlyReport("2026-11").byArea[area]).toBe(0);
      }
    });

    it("R23-d: the area counts add up to the families served", () => {
      const desk = deskWith(AYESHA, BILAL);
      stockUp(desk);
      give(desk, AYESHA.cnic, "2026-12-01");
      give(desk, BILAL.cnic, "2026-12-31");

      const report = desk.getMonthlyReport("2026-12");
      const total = AREAS.reduce((sum, area) => sum + report.byArea[area], 0);

      expect(total).toBe(2);
      expect(total).toBe(report.familiesServed);
    });

    it("R23-e: a ration outside the month is not counted in its area", () => {
      const desk = deskWith(BILAL);
      stockUp(desk);
      give(desk, BILAL.cnic, "2027-01-01");

      expect(desk.getMonthlyReport("2026-12").byArea.Korangi).toBe(0);
      expect(desk.getMonthlyReport("2027-01").byArea.Korangi).toBe(1);
    });
  });

  describe("R24: items used in the month", () => {
    it("R24-a: a Small package adds its five amounts", () => {
      const desk = deskWith(AYESHA);
      stockUp(desk);
      give(desk, AYESHA.cnic, "2026-12-01");

      expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual(SMALL_PACKAGE);
    });

    it("R24-b: a Small and a Large package add together", () => {
      const desk = deskWith(AYESHA, BILAL);
      stockUp(desk);
      give(desk, AYESHA.cnic, "2026-12-01");
      give(desk, BILAL.cnic, "2026-12-31");

      expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual({
        flour: SMALL_PACKAGE.flour + LARGE_PACKAGE.flour,
        rice: SMALL_PACKAGE.rice + LARGE_PACKAGE.rice,
        sugar: SMALL_PACKAGE.sugar + LARGE_PACKAGE.sugar,
        oil: SMALL_PACKAGE.oil + LARGE_PACKAGE.oil,
        daal: SMALL_PACKAGE.daal + LARGE_PACKAGE.daal,
      });
    });

    it("R24-c: an empty month shows every item 0", () => {
      const desk = deskWith(AYESHA);

      for (const item of ITEMS) {
        expect(desk.getMonthlyReport("2026-11").stockUsed[item]).toBe(0);
      }
    });

    it("R24-d: last month's ration is not counted in this month", () => {
      const desk = deskWith(FARAH);
      stockUp(desk);
      give(desk, FARAH.cnic, "2026-11-30");

      for (const item of ITEMS) {
        expect(desk.getMonthlyReport("2026-12").stockUsed[item]).toBe(0);
      }
      expect(desk.getMonthlyReport("2026-11").stockUsed).toEqual(SMALL_PACKAGE);
    });

    it("R24-e: a refused ration adds no item amount", () => {
      const desk = deskWith(AYESHA);
      stockUp(desk, { flour: 9, rice: 5, sugar: 2, oil: 2, daal: 2 });

      expect(desk.distribute(AYESHA.cnic, "2026-12-01").ok).toBe(false);
      for (const item of ITEMS) {
        expect(desk.getMonthlyReport("2026-12").stockUsed[item]).toBe(0);
      }
    });
  });

  describe("R25: eligible families who did not get ration", () => {
    it("R25-a: a served family is not listed and an unserved one is", () => {
      const desk = deskWith(AYESHA, FARAH);
      stockUp(desk);
      give(desk, AYESHA.cnic, "2026-12-01");

      const report = desk.getMonthlyReport("2026-12");

      expect(report.notServed).toEqual([FARAH.cnic]);
      expect(report.notServed).not.toContain(AYESHA.cnic);
    });

    it("R25-b: the list is empty when every eligible family was served", () => {
      const desk = deskWith(AYESHA, BILAL);
      stockUp(desk);
      give(desk, AYESHA.cnic, "2026-12-01");
      give(desk, BILAL.cnic, "2026-12-10");

      const report = desk.getMonthlyReport("2026-12");

      expect(report.familiesServed).toBe(2);
      expect(report.notServed).toEqual([]);
    });

    it("R25-c: the list follows registration order", () => {
      const desk = deskWith(AYESHA, BILAL, FARAH);
      stockUp(desk);
      give(desk, AYESHA.cnic, "2026-12-01");

      expect(desk.getMonthlyReport("2026-12").notServed).toEqual([
        BILAL.cnic,
        FARAH.cnic,
      ]);
    });

    it("R25-d: review and not-eligible families are never listed", () => {
      const desk = deskWith(SANA, IMRAN, AYESHA);

      const report = desk.getMonthlyReport("2026-12");

      expect(report.notServed).toEqual([AYESHA.cnic]);
      expect(report.notServed).not.toContain(SANA.cnic);
      expect(report.notServed).not.toContain(IMRAN.cnic);
    });

    it("R25-e: exactly Rs 8,000 per person is listed; Rs 8,001 is not", () => {
      const desk = deskWith(FARAH, NADIA);

      const report = desk.getMonthlyReport("2026-12");

      expect(report.notServed).toEqual([FARAH.cnic]);
      expect(report.notServed).not.toContain(NADIA.cnic);
    });

    it("R25-f: last month's ration does not remove a family from the list", () => {
      const desk = deskWith(FARAH);
      stockUp(desk);
      give(desk, FARAH.cnic, "2026-11-30");

      expect(desk.getMonthlyReport("2026-11").notServed).toEqual([]);
      expect(desk.getMonthlyReport("2026-12").notServed).toEqual([FARAH.cnic]);
    });

    it("R25-g: the list shows the masked CNIC, not the full CNIC", () => {
      const desk = deskWith(AYESHA, FARAH);
      stockUp(desk);
      give(desk, AYESHA.cnic, "2026-12-01");

      const listed = desk.getMonthlyReport("2026-12").notServed[0];

      expect(listed).toBe(FARAH.cnic);
      expect(maskCnic(listed ?? "")).toBe("42101-*******-5");
      expect(maskCnic(listed ?? "")).not.toContain("5678901");
    });

    it("R25-h: a January ration leaves the family on the December list", () => {
      const desk = deskWith(USMAN);
      stockUp(desk);
      give(desk, USMAN.cnic, "2027-01-01");

      expect(desk.getMonthlyReport("2027-01").familiesServed).toBe(1);
      expect(desk.getMonthlyReport("2026-12").notServed).toEqual([USMAN.cnic]);
    });
  });

  describe("R26: the CSV file", () => {
    const HEADER =
      "Slip,Date,Family,Masked CNIC,Area,Package,Flour (kg),Rice (kg),Sugar (kg),Oil (litres),Daal (kg)";

    it("R26-a: the December CSV has two family rows and the month totals", () => {
      const desk = deskWith(AYESHA, BILAL, FARAH);
      stockUp(desk);
      give(desk, AYESHA.cnic, "2026-12-01");
      give(desk, BILAL.cnic, "2026-12-31");

      const report = desk.getMonthlyReport("2026-12");
      const csv = reportToCsv(
        "2026-12",
        report,
        desk.getMonthlyDistributions("2026-12"),
      );

      expect(reportFileName("2026-12")).toBe("ration-report-2026-12.csv");
      expect(csv).toBe(
        [
          "Month,2026-12",
          "Families served,2",
          HEADER,
          "2026-12-01-001,2026-12-01,Ayesha Khan,42101-*******-1,Orangi,Small,10,5,2,2,2",
          "2026-12-31-001,2026-12-31,Bilal Khan,42101-*******-2,Korangi,Large,20,10,4,4,4",
          "Item,This month",
          "Flour (kg),30",
          "Rice (kg),15",
          "Sugar (kg),6",
          "Oil (litres),6",
          "Daal (kg),6",
        ].join("\n"),
      );
      expect(csv).not.toContain("Families not served");
      expect(csv).not.toContain("Area,Families served");
    });

    it("R26-b: an empty month CSV has no family rows and zero totals", () => {
      const desk = deskWith(AYESHA, BILAL, FARAH);

      const report = desk.getMonthlyReport("2026-11");
      const rows = desk.getMonthlyDistributions("2026-11");

      expect(rows).toEqual([]);
      expect(report.notServed).toHaveLength(3);
      expect(reportToCsv("2026-11", report, rows)).toBe(
        [
          "Month,2026-11",
          "Families served,0",
          HEADER,
          "Item,This month",
          "Flour (kg),0",
          "Rice (kg),0",
          "Sugar (kg),0",
          "Oil (litres),0",
          "Daal (kg),0",
        ].join("\n"),
      );
    });

    it("R26-c: every family row shows the masked CNIC only", () => {
      const desk = deskWith(AYESHA, FARAH);
      stockUp(desk);
      give(desk, AYESHA.cnic, "2026-12-01");

      const csv = reportToCsv(
        "2026-12",
        desk.getMonthlyReport("2026-12"),
        desk.getMonthlyDistributions("2026-12"),
      );

      expect(csv).toContain("Ayesha Khan");
      expect(csv).toContain("42101-*******-1");
      expect(csv).not.toContain("42101-1234567-1");
      expect(csv).not.toContain("Farah Bibi");
    });

    it("R26-d: a future month is refused before download", () => {
      setToday("2026-12-15");
      const desk = deskWith(AYESHA);
      stockUp(desk);

      expectEmptyReport(desk.getMonthlyReport("2027-01"));
      expect(desk.getMonthlyDistributions("2027-01")).toEqual([]);
    });

    it("R26-e: a malformed month is refused before download", () => {
      const desk = deskWith(AYESHA);
      stockUp(desk);

      expectEmptyReport(desk.getMonthlyReport("2026-13"));
      expect(desk.getMonthlyDistributions("2026-13")).toEqual([]);
    });

    it("R26-f: the CSV totals equal the screen and the family rows", () => {
      const desk = deskWith(AYESHA, BILAL, FARAH);
      stockUp(desk);
      give(desk, AYESHA.cnic, "2026-12-01");
      give(desk, BILAL.cnic, "2026-12-31");

      const report = desk.getMonthlyReport("2026-12");
      const rows = desk.getMonthlyDistributions("2026-12");
      const csv = reportToCsv("2026-12", report, rows);

      expect(rows).toHaveLength(2);
      expect(csv).toContain(`Families served,${report.familiesServed}`);
      for (const item of ITEMS) {
        const sum = rows.reduce((total, row) => total + row.package[item], 0);
        expect(sum).toBe(report.stockUsed[item]);
      }
    });
  });
});
