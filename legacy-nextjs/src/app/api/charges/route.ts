import { NextResponse } from "next/server";
import { prisma } from "@/infra/database/prismaClient";
import { chargeSchema } from "@/core/validation/chargeSchema";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const where = status && status !== "ALL" ? { status } : {};

    const charges = await prisma.charge.findMany({
      where,
      orderBy: { dueDate: "asc" },
      include: {
        client: true,
      },
    });

    return NextResponse.json(charges);
  } catch (error: unknown) {
    const errStr = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: "Erro ao buscar cobranças", detail: errStr }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = chargeSchema.parse(body);

    const charge = await prisma.charge.create({
      data: {
        clientId: validated.clientId,
        description: validated.description,
        amount: validated.amount,
        dueDate: validated.dueDate,
        pixKey: validated.pixKey,
        reminderDaysBefore: validated.reminderDaysBefore,
        remindOnDueDate: validated.remindOnDueDate,
        reminderDaysAfter: validated.reminderDaysAfter,
        status: validated.status,
      },
      include: { client: true },
    });

    return NextResponse.json(charge, { status: 201 });
  } catch (error: unknown) {
    if (error && typeof error === "object" && "issues" in error) {
      return NextResponse.json({ error: "Dados inválidos", details: error }, { status: 400 });
    }
    const errStr = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: "Erro ao criar cobrança", detail: errStr }, { status: 500 });
  }
}
