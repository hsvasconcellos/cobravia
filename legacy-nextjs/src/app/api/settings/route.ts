import { NextResponse } from "next/server";
import { prisma } from "@/infra/database/prismaClient";
import { settingSchema } from "@/core/validation/settingSchema";

export async function GET() {
  try {
    let setting = await prisma.emailSetting.findUnique({
      where: { id: "default" },
    });

    if (!setting) {
      setting = await prisma.emailSetting.create({
        data: {
          id: "default",
          provider: "smtp",
          senderName: "Cobravia",
          senderEmail: "cobrancas@cobravia.com",
        },
      });
    }

    return NextResponse.json(setting);
  } catch (error: unknown) {
    const errStr = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: "Erro ao carregar configurações", detail: errStr }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = settingSchema.parse(body);

    const setting = await prisma.emailSetting.upsert({
      where: { id: "default" },
      update: validated,
      create: {
        id: "default",
        ...validated,
      },
    });

    return NextResponse.json(setting);
  } catch (error: unknown) {
    if (error && typeof error === "object" && "issues" in error) {
      return NextResponse.json({ error: "Dados de configuração inválidos", details: error }, { status: 400 });
    }
    const errStr = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: "Erro ao salvar configurações", detail: errStr }, { status: 500 });
  }
}
