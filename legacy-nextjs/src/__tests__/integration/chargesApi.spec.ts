import { describe, it, expect, beforeEach } from "vitest";
import { GET, POST } from "@/app/api/charges/route";
import { prisma } from "@/infra/database/prismaClient";

describe("Charges API Integration Tests", () => {
  let clientId: string;

  beforeEach(async () => {
    await prisma.charge.deleteMany();
    await prisma.client.deleteMany();

    const client = await prisma.client.create({
      data: {
        name: "Empresa Teste LTDA",
        email: "financeiro@empresateste.com",
      },
    });
    clientId = client.id;
  });

  it("should create a charge linked to client", async () => {
    const req = new Request("http://localhost/api/charges", {
      method: "POST",
      body: JSON.stringify({
        clientId,
        description: "Manutenção mensal de servidor",
        amount: 350.0,
        dueDate: "2026-09-10",
        pixKey: "financeiro@empresateste.com",
      }),
    });

    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.id).toBeDefined();
    expect(data.description).toBe("Manutenção mensal de servidor");
    expect(data.amount).toBe(350.0);
    expect(data.status).toBe("PENDING");
  });

  it("should list all charges with client details", async () => {
    await prisma.charge.create({
      data: {
        clientId,
        description: "Consultoria Inicial",
        amount: 500,
        dueDate: new Date("2026-08-30"),
      },
    });

    const req = new Request("http://localhost/api/charges?status=ALL");
    const response = await GET(req);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.length).toBe(1);
    expect(data[0].client.name).toBe("Empresa Teste LTDA");
  });
});
