import { z } from "zod";

export const clientSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  email: z.string().email("Endereço de e-mail inválido"),
  phone: z.string().optional().nullable(),
  document: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export type ClientInput = z.infer<typeof clientSchema>;
