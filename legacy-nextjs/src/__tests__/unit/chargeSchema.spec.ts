import { describe, it, expect } from "vitest";
import { chargeSchema } from "@/core/validation/chargeSchema";

describe("Charge Zod Schema Validation", () => {
  it("should validate a valid charge input", () => {
    const valid = chargeSchema.safeParse({
      clientId: "client-123",
      description: "Hospedagem de Site",
      amount: 120,
      dueDate: "2026-09-01",
      pixKey: "pix@cobravia.com",
    });

    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.dueDate).toBeInstanceOf(Date);
      expect(valid.data.reminderDaysBefore).toBe(3);
    }
  });

  it("should fail if amount is negative or zero", () => {
    const invalid = chargeSchema.safeParse({
      clientId: "client-123",
      description: "Hospedagem",
      amount: 0,
      dueDate: "2026-09-01",
    });

    expect(invalid.success).toBe(false);
  });
});
