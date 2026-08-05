import { describe, it, expect } from "vitest";
import {
  normalizePhoneNumber,
  generateWhatsAppMessage,
  generateWhatsAppLink,
} from "@/core/utils/whatsapp";

describe("WhatsApp Utilities", () => {
  it("should normalize Brazilian phone numbers", () => {
    expect(normalizePhoneNumber("(11) 98765-4321")).toBe("5511987654321");
    expect(normalizePhoneNumber("5511987654321")).toBe("5511987654321");
  });

  it("should generate a friendly WhatsApp message", () => {
    const msg = generateWhatsAppMessage({
      phone: "11987654321",
      clientName: "João Silva",
      description: "Consultoria Mensal",
      amount: 250,
      dueDate: new Date("2026-08-10T00:00:00.000Z"),
      pixKey: "joao@pix.com",
    });

    expect(msg).toContain("Olá, *João Silva*!");
    expect(msg).toContain("Consultoria Mensal");
    expect(msg).toContain("250,00");
    expect(msg).toContain("10/08/2026");
    expect(msg).toContain("joao@pix.com");
  });

  it("should generate valid wa.me URL link", () => {
    const link = generateWhatsAppLink({
      phone: "11987654321",
      clientName: "Maria Souza",
      description: "Serviço Web",
      amount: 500,
      dueDate: "2026-08-20",
    });

    expect(link).toContain("https://wa.me/5511987654321?text=");
    expect(link).toContain(encodeURIComponent("Maria Souza"));
  });
});
