import { z } from "zod";

export const settingSchema = z.object({
  provider: z.enum(["smtp", "resend"]).default("smtp"),
  senderName: z.string().min(2, "Nome do remetente obrigatório").default("Cobravia"),
  senderEmail: z.string().email("E-mail do remetente inválido").default("cobrancas@cobravia.com"),
  smtpHost: z.string().optional().nullable(),
  smtpPort: z.number().int().optional().nullable(),
  smtpUser: z.string().optional().nullable(),
  smtpPass: z.string().optional().nullable(),
  smtpSecure: z.boolean().default(false),
  resendApiKey: z.string().optional().nullable(),
  subjectBefore: z.string().min(1, "Assunto obrigatório"),
  subjectDue: z.string().min(1, "Assunto obrigatório"),
  subjectAfter: z.string().min(1, "Assunto obrigatório"),
  templateHtml: z.string().optional().nullable(),
});

export type SettingInput = z.infer<typeof settingSchema>;
