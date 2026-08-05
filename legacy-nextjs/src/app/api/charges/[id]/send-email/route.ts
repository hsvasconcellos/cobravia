import { NextResponse } from "next/server";
import { prisma } from "@/infra/database/prismaClient";
import { sendNotificationEmail } from "@/infra/email/MailerService";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const charge = await prisma.charge.findUnique({
      where: { id },
      include: { client: true },
    });

    if (!charge || !charge.client) {
      return NextResponse.json({ error: "Cobrança ou cliente não encontrado" }, { status: 404 });
    }

    const result = await sendNotificationEmail({
      chargeId: charge.id,
      recipientEmail: charge.client.email,
      recipientName: charge.client.name,
      description: charge.description,
      amount: charge.amount,
      dueDate: charge.dueDate,
      pixKey: charge.pixKey,
      triggerType: "MANUAL",
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error || "Falha ao enviar e-mail" }, { status: 500 });
    }

    return NextResponse.json({ message: "E-mail de cobrança disparado com sucesso!" });
  } catch (error: unknown) {
    const errStr = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: "Erro ao disparar e-mail", detail: errStr }, { status: 500 });
  }
}
