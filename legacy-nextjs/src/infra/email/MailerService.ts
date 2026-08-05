import nodemailer from "nodemailer";
import { Resend } from "resend";
import { prisma } from "../database/prismaClient";
import { compileTemplate, DEFAULT_EMAIL_TEMPLATE } from "@/core/utils/templateCompiler";
import { formatCurrency, formatDate } from "@/core/utils/formatters";

export interface SendEmailPayload {
  chargeId?: string;
  recipientEmail: string;
  recipientName: string;
  description: string;
  amount: number;
  dueDate: Date | string;
  pixKey?: string | null;
  triggerType: "BEFORE_DUE" | "ON_DUE" | "AFTER_DUE" | "MANUAL";
}

export async function sendNotificationEmail(payload: SendEmailPayload): Promise<{ success: boolean; error?: string }> {
  try {
    let settings = await prisma.emailSetting.findUnique({ where: { id: "default" } });
    
    if (!settings) {
      settings = await prisma.emailSetting.create({
        data: {
          id: "default",
          provider: "smtp",
          senderName: "Cobravia",
          senderEmail: "cobrancas@cobravia.com",
        },
      });
    }

    // Select Subject based on triggerType
    let subject = settings.subjectDue;
    if (payload.triggerType === "BEFORE_DUE") subject = settings.subjectBefore;
    if (payload.triggerType === "AFTER_DUE") subject = settings.subjectAfter;
    if (payload.triggerType === "MANUAL") subject = `Lembrete de Cobrança: ${payload.description}`;

    const formattedAmount = formatCurrency(payload.amount);
    const formattedDueDate = formatDate(payload.dueDate);

    const subjectCompiled = compileTemplate(subject, {
      descricao: payload.description,
      valor: formattedAmount,
      data_vencimento: formattedDueDate,
      nome_cliente: payload.recipientName,
    });

    const pixBlock = payload.pixKey
      ? `<div class="pix-box"><span>Chave PIX para pagamento:</span><div class="pix-key">${payload.pixKey}</div></div>`
      : "";

    const rawTemplate = settings.templateHtml || DEFAULT_EMAIL_TEMPLATE;
    const htmlCompiled = compileTemplate(rawTemplate, {
      nome_cliente: payload.recipientName,
      descricao: payload.description,
      valor: formattedAmount,
      data_vencimento: formattedDueDate,
      chave_pix: payload.pixKey || "",
      bloco_pix: pixBlock,
      nome_empresa: settings.senderName,
    });

    let sentSuccess = false;
    let errorMessage: string | undefined = undefined;

    if (settings.provider === "resend" && settings.resendApiKey) {
      const resend = new Resend(settings.resendApiKey);
      const res = await resend.emails.send({
        from: `${settings.senderName} <${settings.senderEmail}>`,
        to: payload.recipientEmail,
        subject: subjectCompiled,
        html: htmlCompiled,
      });

      if (res.error) {
        sentSuccess = false;
        errorMessage = res.error.message;
      } else {
        sentSuccess = true;
      }
    } else {
      // SMTP configuration or mock for test
      if (!settings.smtpHost || !settings.smtpUser) {
        // Mock fallback if SMTP is not fully configured yet
        console.log(`[MOCK EMAIL DISPATCH] To: ${payload.recipientEmail} | Subject: ${subjectCompiled}`);
        sentSuccess = true;
      } else {
        const transporter = nodemailer.createTransport({
          host: settings.smtpHost,
          port: settings.smtpPort || 587,
          secure: settings.smtpSecure,
          auth: {
            user: settings.smtpUser,
            pass: settings.smtpPass || "",
          },
        });

        await transporter.sendMail({
          from: `"${settings.senderName}" <${settings.senderEmail}>`,
          to: payload.recipientEmail,
          subject: subjectCompiled,
          html: htmlCompiled,
        });

        sentSuccess = true;
      }
    }

    // Save notification log
    await prisma.notificationLog.create({
      data: {
        chargeId: payload.chargeId || null,
        recipientEmail: payload.recipientEmail,
        recipientName: payload.recipientName,
        subject: subjectCompiled,
        triggerType: payload.triggerType,
        status: sentSuccess ? "SENT" : "FAILED",
        errorMessage: errorMessage || null,
      },
    });

    return { success: sentSuccess, error: errorMessage };
  } catch (err: unknown) {
    const errStr = err instanceof Error ? err.message : String(err);
    console.error("[MailerService Error]:", errStr);

    try {
      await prisma.notificationLog.create({
        data: {
          chargeId: payload.chargeId || null,
          recipientEmail: payload.recipientEmail,
          recipientName: payload.recipientName,
          subject: `Cobrança: ${payload.description}`,
          triggerType: payload.triggerType,
          status: "FAILED",
          errorMessage: errStr,
        },
      });
    } catch (e) {
      // Ignore DB error logging failure
    }

    return { success: false, error: errStr };
  }
}
