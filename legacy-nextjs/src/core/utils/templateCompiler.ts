export function compileTemplate(template: string, vars: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(vars)) {
    const placeholder = new RegExp(`\\{${key}\\}`, "g");
    result = result.replace(placeholder, value || "");
  }
  // Replace any leftover unsupplied {variable} tags with empty string
  result = result.replace(/\{[a-zA-Z0-9_]+\}/g, "");
  return result;
}

export const DEFAULT_EMAIL_TEMPLATE = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7f6; margin: 0; padding: 20px; color: #333; }
    .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
    .header { background: linear-gradient(135deg, #4f46e5, #3b82f6); padding: 30px 20px; text-align: center; color: white; }
    .header h1 { margin: 0; font-size: 24px; font-weight: 700; }
    .content { padding: 30px 25px; }
    .card { background: #f8fafc; border-left: 4px solid #4f46e5; padding: 20px; border-radius: 6px; margin: 20px 0; }
    .card-row { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 15px; }
    .card-row strong { color: #1e293b; }
    .pix-box { background: #eff6ff; border: 1px dashed #3b82f6; padding: 15px; border-radius: 8px; text-align: center; margin-top: 20px; }
    .pix-key { font-family: monospace; font-size: 16px; font-weight: bold; color: #1d4ed8; word-break: break-all; margin-top: 5px; }
    .footer { text-align: center; padding: 20px; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Cobravia</h1>
    </div>
    <div class="content">
      <p>Olá, <strong>{nome_cliente}</strong>,</p>
      <p>Este é um aviso automático sobre a sua cobrança cadastrada:</p>
      
      <div class="card">
        <div class="card-row"><span>Descrição:</span> <strong>{descricao}</strong></div>
        <div class="card-row"><span>Valor:</span> <strong style="color: #059669; font-size: 18px;">{valor}</strong></div>
        <div class="card-row"><span>Vencimento:</span> <strong>{data_vencimento}</strong></div>
      </div>

      {bloco_pix}

      <p style="margin-top: 25px; font-size: 14px; color: #64748b;">
        Caso já tenha realizado o pagamento, favor desconsiderar este e-mail.
      </p>
    </div>
    <div class="footer">
      Mensagem enviada por {nome_empresa} via Cobravia
    </div>
  </div>
</body>
</html>
`;
