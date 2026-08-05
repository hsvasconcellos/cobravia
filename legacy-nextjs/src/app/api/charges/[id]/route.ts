import { NextResponse } from "next/server";
import { prisma } from "@/infra/database/prismaClient";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const dataToUpdate: Record<string, unknown> = {};

    if (body.status) {
      dataToUpdate.status = body.status;
      if (body.status === "PAID") {
        dataToUpdate.paidAt = new Date();
      } else if (body.status !== "PAID") {
        dataToUpdate.paidAt = null;
      }
    }

    if (body.description) dataToUpdate.description = body.description;
    if (body.amount !== undefined) dataToUpdate.amount = Number(body.amount);
    if (body.dueDate) dataToUpdate.dueDate = new Date(body.dueDate);
    if (body.pixKey !== undefined) dataToUpdate.pixKey = body.pixKey;

    const charge = await prisma.charge.update({
      where: { id },
      data: dataToUpdate,
      include: { client: true },
    });

    return NextResponse.json(charge);
  } catch (error: unknown) {
    const errStr = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: "Erro ao atualizar cobrança", detail: errStr }, { status: 400 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await prisma.charge.delete({ where: { id } });
    return NextResponse.json({ message: "Cobrança removida com sucesso" });
  } catch (error: unknown) {
    const errStr = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: "Erro ao remover cobrança", detail: errStr }, { status: 400 });
  }
}
