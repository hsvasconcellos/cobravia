import { describe, it, expect } from "vitest";
import { formatCurrency, formatDate, formatDocument } from "@/core/utils/formatters";

describe("Formatters Utility", () => {
  it("should format currency to BRL correctly", () => {
    const formatted = formatCurrency(150.5);
    expect(formatted).toContain("150,50");
    expect(formatted).toContain("R$");
  });

  it("should format dates to dd/mm/yyyy UTC format", () => {
    const date = new Date("2026-08-15T00:00:00.000Z");
    const formatted = formatDate(date);
    expect(formatted).toBe("15/08/2026");
  });

  it("should format CPF correctly", () => {
    const formatted = formatDocument("12345678901");
    expect(formatted).toBe("123.456.789-01");
  });

  it("should format CNPJ correctly", () => {
    const formatted = formatDocument("12345678000195");
    expect(formatted).toBe("12.345.678/0001-95");
  });
});
