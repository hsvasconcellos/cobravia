import { NextResponse } from "next/server";
import { prisma } from "@/infra/database/prismaClient";
import { clientSchema } from "@/core/validation/clientSchema";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validated = clientSchema.parse(body);

    const client = await prisma.client.update({
      where: { id },
      data: validated,
    });

    return NextResponse.json(client);
  } catch (error: unknown) {
    const errStr = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: "Erro ao atualizar cliente", detail: errStr }, { status: 400 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await prisma.client.delete({ where: { id } });
    return NextResponse.json({ message: "Cliente removido com sucesso" });
  } catch (error: unknown) {
    const errStr = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: "Erro ao remover cliente", detail: errStr }, { status: 400 });
  }
}
