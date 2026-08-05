import { NextResponse } from "next/server";
import { prisma } from "@/infra/database/prismaClient";

export async function GET() {
  try {
    const logs = await prisma.notificationLog.findMany({
      orderBy: { sentAt: "desc" },
      take: 100,
      include: {
        charge: true,
      },
    });

    return NextResponse.json(logs);
  } catch (error: unknown) {
    const errStr = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: "Erro ao carregar logs", detail: errStr }, { status: 500 });
  }
}
