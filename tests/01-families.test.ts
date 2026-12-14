import { describe, expect, it } from "vitest";
import {
  createRationDesk,
  maskCnic,
  type FamilyInput,
  type RationDesk,
  type Result,
  type Status,
} from "@/lib/ration-desk";

type RegisterResult = Result<{ status: Status }>;

/** A valid family. Each test overrides only the field it checks. */
function validFamily(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Ayesha Khan",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 20000,
    ...overrides,
  };
}

function expectSavedWithStatus(result: RegisterResult, status: Status): void {
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  expect(result.status).toBe(status);
}

function expectRefused(result: RegisterResult): void {
  expect(result.ok).toBe(false);
  if (result.ok) return;
  expect(result.error.trim().length).toBeGreaterThan(0);
}

/** Reads the saved family count through the public data snapshot. */
function savedFamilyCount(desk: RationDesk): number {
  const data = desk.getData() as { families?: unknown[] } | undefined;
  return data?.families?.length ?? 0;
}

describe("Feature 1: Families", () => {
  describe("R1: head of family name", () => {
    it("R1-a: saves a valid family as eligible", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validFamily());

      expectSavedWithStatus(result, "eligible");
      expect(desk.getFamily("42101-1234567-1")?.name).toBe("Ayesha Khan");
    });

    it("R1-b: refuses an empty or spaces-only name and saves nothing", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ name: "" })));
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();

      expectRefused(desk.registerFamily(validFamily({ name: "   " })));
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R1-c: refuses a digits-only name with the exact message", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validFamily({ name: "12345" }));

      expect(result).toEqual({ ok: false, error: "Family head name must contain valid text." });
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R1-d: accepts a name with letters and digits", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validFamily({ name: "Ali Khan123" }));

      expect(result.ok).toBe(true);
      expect(desk.getFamily("42101-1234567-1")?.name).toBe("Ali Khan123");
    });

    it("R1-e: trims spaces around the name before saving", () => {
      const desk = createRationDesk();

      expect(desk.registerFamily(validFamily({ name: " Ali Khan " })).ok).toBe(true);
      expect(desk.getFamily("42101-1234567-1")?.name).toBe("Ali Khan");
    });

    it("R1-f: accepts a single-word name", () => {
      const desk = createRationDesk();

      expect(desk.registerFamily(validFamily({ name: "Ali" })).ok).toBe(true);
    });

    it("R1-g: accepts a name with spaces between words", () => {
      const desk = createRationDesk();

      expect(desk.registerFamily(validFamily({ name: "Ali Ahmed Khan" })).ok).toBe(true);
    });

    it("R1-h: refuses a non-string name and saves nothing", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validFamily({ name: 12345 as unknown as string }));

      expect(result).toEqual({ ok: false, error: "Family head name must contain valid text." });
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
      expect(savedFamilyCount(desk)).toBe(0);
    });
  });

  describe("R2: CNIC format", () => {
    it("R2-a: accepts 42101-1234567-1", () => {
      const desk = createRationDesk();

      expect(desk.registerFamily(validFamily({ cnic: "42101-1234567-1" })).ok).toBe(true);
    });

    it("R2-b: refuses a CNIC with a 4-digit start", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ cnic: "4210-1234567-1" })));
    });

    it("R2-c: refuses a CNIC with a 6-digit middle", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ cnic: "42101-123456-1" })));
    });

    it("R2-d: refuses a CNIC with a 2-digit end", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ cnic: "42101-1234567-12" })));
    });

    it("R2-e: refuses a CNIC that contains a letter", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ cnic: "4210A-1234567-1" })));
    });
  });

  describe("R3: phone format", () => {
    it("R3-a: accepts 03001234567", () => {
      const desk = createRationDesk();

      expect(desk.registerFamily(validFamily({ phone: "03001234567" })).ok).toBe(true);
    });

    it("R3-b: refuses a 10-digit phone", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ phone: "0300123456" })));
    });

    it("R3-c: refuses a 12-digit phone", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ phone: "030012345678" })));
    });

    it("R3-d: refuses a phone that does not start with 03", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ phone: "04001234567" })));
    });

    it("R3-e: refuses a phone that contains a letter", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ phone: "0300123456a" })));
    });
  });

  describe("R4: area", () => {
    it("R4-a: accepts Orangi", () => {
      const desk = createRationDesk();

      expect(desk.registerFamily(validFamily({ area: "Orangi" })).ok).toBe(true);
    });

    it("R4-b: accepts Naya Nazimabad", () => {
      const desk = createRationDesk();

      expect(desk.registerFamily(validFamily({ area: "Naya Nazimabad" })).ok).toBe(true);
    });

    it("R4-c: refuses Karachi, which is not in the list", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ area: "Karachi" })));
    });

    it("R4-d: refuses lowercase orangi", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ area: "orangi" })));
    });
  });

  describe("R5: family members", () => {
    it("R5-a: accepts 1 member", () => {
      const desk = createRationDesk();

      expect(desk.registerFamily(validFamily({ members: 1, income: 5000 })).ok).toBe(true);
    });

    it("R5-b: refuses 0 members", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ members: 0 })));
    });

    it("R5-c: accepts 20 members", () => {
      const desk = createRationDesk();

      expect(desk.registerFamily(validFamily({ members: 20, income: 5000 })).ok).toBe(true);
    });

    it("R5-d: refuses 21 members", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ members: 21 })));
    });

    it("R5-e: refuses 4.5 members", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ members: 4.5 })));
    });
  });

  describe("R6: monthly income", () => {
    it("R6-a: accepts an income of 0", () => {
      const desk = createRationDesk();

      expect(desk.registerFamily(validFamily({ members: 4, income: 0 })).ok).toBe(true);
    });

    it("R6-b: accepts an income of 25000", () => {
      const desk = createRationDesk();

      expect(desk.registerFamily(validFamily({ income: 25000 })).ok).toBe(true);
    });

    it("R6-c: refuses an income of 25000.5", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ income: 25000.5 })));
    });

    it("R6-d: refuses a negative income", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ income: -1 })));
    });
  });

  describe("R7: no duplicate CNIC", () => {
    it("R7-a: refuses a second family with the same CNIC and a different name", () => {
      const desk = createRationDesk();

      expect(desk.registerFamily(validFamily({ name: "Ayesha Khan" })).ok).toBe(true);
      expectRefused(desk.registerFamily(validFamily({ name: "Bilal Khan" })));

      expect(desk.getFamily("42101-1234567-1")?.name).toBe("Ayesha Khan");
      expect(savedFamilyCount(desk)).toBe(1);
    });

    it("R7-b: refuses a duplicate CNIC entered with spaces around it", () => {
      const desk = createRationDesk();

      expect(desk.registerFamily(validFamily()).ok).toBe(true);
      expectRefused(desk.registerFamily(validFamily({ name: "Bilal Khan", cnic: " 42101-1234567-1 " })));

      expect(desk.getFamily("42101-1234567-1")?.name).toBe("Ayesha Khan");
      expect(savedFamilyCount(desk)).toBe(1);
    });
  });

  describe("R8: eligibility status", () => {
    it("R8-a: 1 member at 8000 is eligible", () => {
      const desk = createRationDesk();

      expectSavedWithStatus(desk.registerFamily(validFamily({ members: 1, income: 8000 })), "eligible");
    });

    it("R8-b: 1 member at 7999 is eligible", () => {
      const desk = createRationDesk();

      expectSavedWithStatus(desk.registerFamily(validFamily({ members: 1, income: 7999 })), "eligible");
    });

    it("R8-c: 1 member at 8001 is review", () => {
      const desk = createRationDesk();

      expectSavedWithStatus(desk.registerFamily(validFamily({ members: 1, income: 8001 })), "review");
    });

    it("R8-d: 1 member at 12000 is review", () => {
      const desk = createRationDesk();

      expectSavedWithStatus(desk.registerFamily(validFamily({ members: 1, income: 12000 })), "review");
    });

    it("R8-e: 1 member at 12001 is not eligible", () => {
      const desk = createRationDesk();

      expectSavedWithStatus(desk.registerFamily(validFamily({ members: 1, income: 12001 })), "not_eligible");
    });

    it("R8-f: 2 members at 16000 is eligible", () => {
      const desk = createRationDesk();

      expectSavedWithStatus(desk.registerFamily(validFamily({ members: 2, income: 16000 })), "eligible");
    });

    it("R8-g: 2 members at 16001 is review", () => {
      const desk = createRationDesk();

      expectSavedWithStatus(desk.registerFamily(validFamily({ members: 2, income: 16001 })), "review");
    });

    it("R8-h: 3 members at 36000 is review", () => {
      const desk = createRationDesk();

      expectSavedWithStatus(desk.registerFamily(validFamily({ members: 3, income: 36000 })), "review");
    });

    it("R8-i: 3 members at 36001 is not eligible", () => {
      const desk = createRationDesk();

      expectSavedWithStatus(desk.registerFamily(validFamily({ members: 3, income: 36001 })), "not_eligible");
    });

    it("R8-j: 4 members at 24000 is eligible", () => {
      const desk = createRationDesk();

      expectSavedWithStatus(desk.registerFamily(validFamily({ members: 4, income: 24000 })), "eligible");
    });

    it("R8-k: 4 members at income 0 is eligible", () => {
      const desk = createRationDesk();

      expectSavedWithStatus(desk.registerFamily(validFamily({ members: 4, income: 0 })), "eligible");
    });

    it("R8-l: 2 members at 8001 is eligible at Rs 4000.50 each (not rounded)", () => {
      const desk = createRationDesk();

      expectSavedWithStatus(desk.registerFamily(validFamily({ members: 2, income: 8001 })), "eligible");
    });
  });

  describe("R9: CNIC is masked", () => {
    it("R9-a: maskCnic hides the middle of the CNIC", () => {
      expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
    });

    it("R9-b: the list value shows only the masked CNIC", () => {
      const desk = createRationDesk();
      desk.registerFamily(validFamily());

      const family = desk.getFamily("42101-1234567-1");
      expect(family).toBeDefined();

      const shown = maskCnic(family!.cnic);
      expect(shown).toBe("42101-*******-1");
      expect(shown).not.toContain("1234567");
    });
  });

  describe("R10: invalid input saves nothing", () => {
    it("R10-a: an invalid member count saves nothing", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ members: 0 })));
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
      expect(savedFamilyCount(desk)).toBe(0);
    });

    it("R10-b: two bad fields give one message and save nothing", () => {
      const desk = createRationDesk();

      expectRefused(desk.registerFamily(validFamily({ cnic: "bad-cnic", phone: "123" })));
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
      expect(savedFamilyCount(desk)).toBe(0);
    });
  });
});
