import { describe, it, expect, beforeEach } from "vitest";
import { GET, POST } from "@/app/api/clients/route";
import { prisma } from "@/infra/database/prismaClient";

describe("Clients API Integration Tests", () => {
  beforeEach(async () => {
    await prisma.client.deleteMany();
  });

  it("should return empty list when no clients exist", async () => {
    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBe(0);
  });

  it("should create a new client successfully", async () => {
    const req = new Request("http://localhost/api/clients", {
      method: "POST",
      body: JSON.stringify({
        name: "Carlos Eduardo",
        email: "carlos@cobravia.com",
        phone: "11987654321",
        document: "12345678909",
      }),
    });

    const response = await POST(req);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.id).toBeDefined();
    expect(data.name).toBe("Carlos Eduardo");
    expect(data.email).toBe("carlos@cobravia.com");
  });
});
