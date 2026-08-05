import { formatCurrency, formatDate } from "./formatters";

interface WhatsAppParams {
  phone: string;
  clientName: string;
  description: string;
  amount: number;
  dueDate: Date | string;
  pixKey?: string | null;
}

export function normalizePhoneNumber(phone: string): string {
  let cleaned = phone.replace(/\D/g, "");
  if (!cleaned) return "";

  // Standardize Brazilian mobile phone numbers (add 55 if missing)
  if (cleaned.length === 10 || cleaned.length === 11) {
    cleaned = `55${cleaned}`;
  }
  return cleaned;
}

export function generateWhatsAppMessage(params: WhatsAppParams): string {
  const formattedAmount = formatCurrency(params.amount);
  const formattedDate = formatDate(params.dueDate);

  let message = `Olá, *${params.clientName}*! 👋\n\n`;
  message += `Passando para lembrar sobre a sua cobrança referentes a: *${params.description}*.\n`;
  message += `💵 *Valor:* ${formattedAmount}\n`;
  message += `📅 *Vencimento:* ${formattedDate}\n`;

  if (params.pixKey) {
    message += `\n🔑 *Chave PIX:* ${params.pixKey}\n`;
  }

  message += `\nCaso já tenha efetuado o pagamento, favor desconsiderar esta mensagem.\nObrigado!`;
  return message;
}

export function generateWhatsAppLink(params: WhatsAppParams): string {
  const normalizedPhone = normalizePhoneNumber(params.phone);
  if (!normalizedPhone) return "";

  const text = generateWhatsAppMessage(params);
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(text)}`;
}
