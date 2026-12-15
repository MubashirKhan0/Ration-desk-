import { describe, expect, it } from "vitest";
import {
  ITEMS,
  createRationDesk,
  packageFor,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";

const REGISTERED_CNIC = "42101-1234567-1";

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

function stockOf(desk: RationDesk): Record<Item, number> {
  return desk.getStock();
}

/** Every stock value must stay at 0 or above (R15). */
function expectNoNegativeStock(desk: RationDesk): void {
  for (const item of ITEMS) {
    expect(stockOf(desk)[item]).toBeGreaterThanOrEqual(0);
  }
}

function fillAll(desk: RationDesk, quantity: number): void {
  for (const item of ITEMS) {
    desk.addStock(item, quantity);
  }
}

describe("Feature 2: Stock", () => {
  describe("R11: the five items and stock at 0", () => {
    it("R11-a: a new desk starts with all five items at 0", () => {
      const desk = createRationDesk();

      expect(stockOf(desk)).toEqual({
        flour: 0,
        rice: 0,
        sugar: 0,
        oil: 0,
        daal: 0,
      });
    });

    it("R11-b: the stock list has the five items with their units", () => {
      const desk = createRationDesk();
      const stock = stockOf(desk);

      // The rules layer exposes the five items; the page labels them
      // kg for flour, rice, sugar and daal, and litres for oil.
      expect(Object.keys(stock)).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
      expect([...ITEMS]).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
    });

    it("R11-c: adding milk is refused and saves nothing", () => {
      const desk = createRationDesk();
      const result = desk.addStock("milk", 10);

      expect(result.ok).toBe(false);
      expect(stockOf(desk)).toEqual({
        flour: 0,
        rice: 0,
        sugar: 0,
        oil: 0,
        daal: 0,
      });
    });
  });

  describe("R12: adding stock", () => {
    it("R12-a: adding 25 kg of flour to 0 makes 25", () => {
      const desk = createRationDesk();

      expect(desk.addStock("flour", 25).ok).toBe(true);
      expect(stockOf(desk).flour).toBe(25);
    });

    it("R12-b: adding 10 kg of flour to 25 makes 35", () => {
      const desk = createRationDesk();
      desk.addStock("flour", 25);

      expect(desk.addStock("flour", 10).ok).toBe(true);
      expect(stockOf(desk).flour).toBe(35);
    });

    it("R12-c: adding 1 is accepted at the minimum", () => {
      const desk = createRationDesk();

      expect(desk.addStock("rice", 1).ok).toBe(true);
      expect(stockOf(desk).rice).toBe(1);
    });

    it("R12-d: adding 0 is refused at just below the minimum", () => {
      const desk = createRationDesk();
      desk.addStock("rice", 1);

      const result = desk.addStock("rice", 0);
      expect(result.ok).toBe(false);
      expect(stockOf(desk).rice).toBe(1);
    });

    it("R12-e: adding 2 is accepted just above the minimum", () => {
      const desk = createRationDesk();
      desk.addStock("rice", 1);

      expect(desk.addStock("rice", 2).ok).toBe(true);
      expect(stockOf(desk).rice).toBe(3);
    });

    it("R12-f: adding -1 is refused", () => {
      const desk = createRationDesk();
      desk.addStock("sugar", 5);

      const result = desk.addStock("sugar", -1);
      expect(result.ok).toBe(false);
      expect(stockOf(desk).sugar).toBe(5);
    });

    it("R12-g: adding 1.5 is refused", () => {
      const desk = createRationDesk();
      desk.addStock("sugar", 5);

      const result = desk.addStock("sugar", 1.5);
      expect(result.ok).toBe(false);
      expect(stockOf(desk).sugar).toBe(5);
    });

    it("R12-h: adding text `five` is refused", () => {
      const desk = createRationDesk();

      const result = desk.addStock("oil", "five" as unknown as number);
      expect(result.ok).toBe(false);
      expect(stockOf(desk).oil).toBe(0);
    });
  });

  describe("R13: package by family size", () => {
    it("R13-a: 1 member gets the Small package", () => {
      expect(packageFor(1)).toEqual(SMALL_PACKAGE);
    });

    it("R13-b: 4 members get the Small package", () => {
      expect(packageFor(4)).toEqual(SMALL_PACKAGE);
    });

    it("R13-c: 5 members get the Large package", () => {
      expect(packageFor(5)).toEqual(LARGE_PACKAGE);
    });

    it("R13-d: 20 members get the Large package", () => {
      expect(packageFor(20)).toEqual(LARGE_PACKAGE);
    });
  });

  describe("R14: low-stock warning at 10 or less", () => {
    it("R14-a: stock 10 warns at the limit", () => {
      const desk = createRationDesk();
      desk.addStock("flour", 10);

      expect(desk.getLowStockItems()).toContain("flour");
    });

    it("R14-b: stock 9 warns just below the limit", () => {
      const desk = createRationDesk();
      desk.addStock("flour", 9);

      expect(desk.getLowStockItems()).toContain("flour");
    });

    it("R14-c: stock 11 does not warn just above the limit", () => {
      const desk = createRationDesk();
      desk.addStock("flour", 11);

      expect(desk.getLowStockItems()).not.toContain("flour");
    });

    it("R14-d: flour 10 and rice 4 both warn", () => {
      const desk = createRationDesk();
      desk.addStock("flour", 10);
      desk.addStock("rice", 4);

      const low = desk.getLowStockItems();
      expect(low).toContain("flour");
      expect(low).toContain("rice");
    });

    it("R14-e: all items 11 or more show no warning", () => {
      const desk = createRationDesk();
      fillAll(desk, 11);

      expect(desk.getLowStockItems()).toEqual([]);
    });

    it("R14-f: all items 0 show all five warnings", () => {
      const desk = createRationDesk();

      expect(desk.getLowStockItems()).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
    });
  });

  describe("R15: stock never goes below 0", () => {
    it("R15-a: a refused add of 0 leaves flour at 0, not negative", () => {
      const desk = createRationDesk();

      const result = desk.addStock("flour", 0);
      expect(result.ok).toBe(false);
      expect(stockOf(desk).flour).toBe(0);
      expectNoNegativeStock(desk);
    });

    it("R15-b: a new desk never shows negative stock", () => {
      const desk = createRationDesk();

      expectNoNegativeStock(desk);
      expect(stockOf(desk)).toEqual({
        flour: 0,
        rice: 0,
        sugar: 0,
        oil: 0,
        daal: 0,
      });
    });

    it("R15-c: after an accepted add every item is 0 or more", () => {
      const desk = createRationDesk();
      desk.addStock("flour", 3);
      desk.addStock("rice", 4);
      desk.addStock("sugar", 5);
      desk.addStock("oil", 6);
      desk.addStock("daal", 7);

      expectNoNegativeStock(desk);
    });

    it("R15-d: a refused package takes nothing and leaves no item below 0", () => {
      const desk = createRationDesk();
      const before = stockOf(desk);

      const result = desk.distribute(REGISTERED_CNIC, "2026-12-14");

      expect(result.ok).toBe(false);
      expect(stockOf(desk)).toEqual(before);
      expectNoNegativeStock(desk);
    });
  });
});
