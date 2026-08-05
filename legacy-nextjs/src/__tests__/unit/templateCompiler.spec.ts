import { describe, it, expect } from "vitest";
import { compileTemplate } from "@/core/utils/templateCompiler";

describe("Template Compiler", () => {
  it("should replace placeholders correctly", () => {
    const template = "Olá {nome_cliente}, o valor de {valor} vence em {data_vencimento}.";
    const compiled = compileTemplate(template, {
      nome_cliente: "Carlos",
      valor: "R$ 100,00",
      data_vencimento: "15/08/2026",
    });

    expect(compiled).toBe("Olá Carlos, o valor de R$ 100,00 vence em 15/08/2026.");
  });

  it("should handle missing variables by replacing with empty string", () => {
    const template = "Chave PIX: {chave_pix}";
    const compiled = compileTemplate(template, {});
    expect(compiled).toBe("Chave PIX: ");
  });
});
