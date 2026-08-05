import { NextResponse } from "next/server";
import { prisma } from "@/infra/database/prismaClient";
import { clientSchema } from "@/core/validation/clientSchema";

export async function GET() {
  try {
    const clients = await prisma.client.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { charges: true },
        },
      },
    });
    return NextResponse.json(clients);
  } catch (error: unknown) {
    const errStr = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: "Erro ao buscar clientes", detail: errStr }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = clientSchema.parse(body);

    const client = await prisma.client.create({
      data: validated,
    });

    return NextResponse.json(client, { status: 201 });
  } catch (error: unknown) {
    if (error && typeof error === "object" && "issues" in error) {
      return NextResponse.json({ error: "Dados inválidos", details: error }, { status: 400 });
    }
    const errStr = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: "Erro ao criar cliente", detail: errStr }, { status: 500 });
  }
}
