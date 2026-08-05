import { describe, it, expect } from "vitest";
import { clientSchema } from "@/core/validation/clientSchema";

describe("Client Zod Schema Validation", () => {
  it("should validate a valid client input", () => {
    const valid = clientSchema.safeParse({
      name: "Ana Paula",
      email: "ana@exemplo.com",
      phone: "11999998888",
      document: "12345678900",
    });

    expect(valid.success).toBe(true);
  });

  it("should fail validation if email is invalid", () => {
    const invalid = clientSchema.safeParse({
      name: "Ana Paula",
      email: "email-invalido",
    });

    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(invalid.error.issues[0].message).toContain("inválido");
    }
  });

  it("should fail if name is too short", () => {
    const invalid = clientSchema.safeParse({
      name: "A",
      email: "ana@exemplo.com",
    });

    expect(invalid.success).toBe(false);
  });
});
