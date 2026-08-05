import { z } from "zod";

export const chargeSchema = z.object({
  clientId: z.string().min(1, "Selecione um cliente"),
  description: z.string().min(2, "A descrição deve ter pelo menos 2 caracteres"),
  amount: z.number().positive("O valor deve ser maior que zero"),
  dueDate: z.string().or(z.date()).transform((val) => new Date(val)),
  pixKey: z.string().optional().nullable(),
  reminderDaysBefore: z.number().int().min(0).default(3),
  remindOnDueDate: z.boolean().default(true),
  reminderDaysAfter: z.number().int().min(0).default(3),
  status: z.enum(["PENDING", "PAID", "OVERDUE", "CANCELED"]).default("PENDING"),
});

export type ChargeInput = z.infer<typeof chargeSchema>;
