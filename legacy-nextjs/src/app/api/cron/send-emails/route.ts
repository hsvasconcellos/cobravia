import { NextResponse } from "next/server";
import { processScheduledReminders } from "@/core/use-cases/processReminders";

export async function GET() {
  try {
    const result = await processScheduledReminders();
    return NextResponse.json({
      success: true,
      message: `Varredura concluída. ${result.processedCount} cobranças analisadas, ${result.sentCount} e-mails disparados.`,
      result,
    });
  } catch (error: unknown) {
    const errStr = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: "Erro no agendador de e-mails", detail: errStr }, { status: 500 });
  }
}

export async function POST() {
  return GET();
}
