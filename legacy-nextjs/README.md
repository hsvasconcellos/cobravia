<p align="center">
  <img src="logo.png" alt="Cobravia Logo" width="220" />
</p>

<h1 align="center">Cobravia</h1>

<p align="center">
  <b>Sistema de Gestão de Cobranças e Automação de Lembretes por E-mail para Microempreendedores</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Prisma-7-2d3748?style=for-the-badge&logo=prisma" alt="Prisma ORM" />
  <img src="https://img.shields.io/badge/SQLite-003b57?style=for-the-badge&logo=sqlite" alt="SQLite" />
  <img src="https://img.shields.io/badge/Vitest-18_Passed-6e9f18?style=for-the-badge&logo=vitest" alt="Vitest" />
</p>

---

## 📌 Sobre o Cobravia

O **Cobravia** é um sistema completo, leve, moderno e extremamente responsivo desenvolvido para atender às necessidades de microempreendedores (MEIs, freelancers, autônomos e pequenas empresas).

A plataforma permite cadastrar clientes, registrar cobranças com datas de vencimento e **Chave PIX**, disponibilizar atalhos rápidos para cobrança via **WhatsApp Web** e automatizar o disparo de lembretes por e-mail no pré-vencimento, no dia do vencimento e em atraso.

---

## ✨ Funcionalidades Principais

- 📊 **Dashboard Financeiro Inteligente**: Indicadores em tempo real de *Total a Receber*, *Total Recebido*, *Cobranças Vencidas* e *Clientes Ativos*.
- 👥 **Gestão Completa de Clientes (CRUD)**: Cadastro com nome, e-mail, telefone/WhatsApp, CPF/CNPJ e observações internas.
- 💵 **Gestão de Cobranças com PIX**: Cadastro de cobranças vinculadas ao cliente com valor, data de vencimento e Chave PIX.
- 💬 **Cobrar via WhatsApp Web**: Gerador automático de links `wa.me` com mensagem codificada pronta contendo os dados da cobrança.
- ✉️ **Disparo Automático e Manual de E-mails**:
  - Motor agendado (`/api/cron/send-emails`) com regras pré-configuradas (3 dias antes, no dia do vencimento, 3 dias após se atrasado).
  - Botão de disparo manual com 1 clique para cada cobrança.
- ⚙️ **Provedor Flexível de E-mail**: Suporte para **SMTP Customizado** (Gmail, Outlook, Hostinger) ou chave de API **Resend**.
- 📜 **Histórico Visual de Logs**: Registro detalhado em tempo real de todas as tentativas e disparos (`SENT` / `FAILED`).
- 👁️ **Preview de E-mail ao Vivo**: Editor de modelos HTML com injeção de tags dinâmicas e visualização em tempo real.

---

## 🛠️ Stack Tecnológica & Arquitetura

O sistema foi construído seguindo os princípios de **Clean Architecture / Domain-Driven Design (DDD)** com separação entre a camada de domínio, casos de uso, validação e infraestrutura:

| Camada | Tecnologia |
| :--- | :--- |
| **Framework Fullstack** | [Next.js 15](https://nextjs.org/) (App Router, TypeScript 5) |
| **Estilização & Design** | [Tailwind CSS](https://tailwindcss.com/) + Google Fonts ([Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans)) |
| **Validação de Runtime** | [Zod](https://zod.dev/) |
| **Banco de Dados & ORM** | SQLite + [Prisma ORM v7](https://www.prisma.io/) com `@prisma/adapter-better-sqlite3` |
| **Envio de E-mails** | Nodemailer & [Resend API](https://resend.com/) |
| **Suíte de Testes** | [Vitest](https://vitest.dev/) (100% dos testes unitários e de integração aprovados) |

---

## 📂 Estrutura de Pastas

```
cobravia/
├── logo.png                       # Logo oficial da marca
├── prisma/
│   ├── schema.prisma              # Modelos: Client, Charge, EmailSetting, NotificationLog
│   └── dev.db                     # Banco de dados SQLite local
├── src/
│   ├── app/
│   │   ├── layout.tsx             # Layout raiz com fonte Plus Jakarta Sans
│   │   ├── page.tsx               # Dashboard Principal
│   │   ├── cobrancas/page.tsx     # Gestão de Cobranças
│   │   ├── clientes/page.tsx      # Gestão de Clientes
│   │   ├── logs/page.tsx          # Histórico de Disparos de E-mail
│   │   ├── configuracoes/page.tsx # Configurações SMTP / Resend & Preview
│   │   └── api/                   # Rotas da API REST & Cron Route
│   ├── components/                # Sidebar, Header, StatCard, ClientModal, ChargeModal
│   ├── core/
│   │   ├── utils/                 # formatters, whatsapp, templateCompiler
│   │   ├── validation/            # clientSchema, chargeSchema, settingSchema
│   │   └── use-cases/             # processReminders
│   ├── infra/
│   │   ├── database/              # prismaClient singleton com driver adapter
│   │   └── email/                 # MailerService (Nodemailer / Resend)
│   └── __tests__/                 # Suíte completa de testes unitários e integração
├── vitest.config.ts               # Configuração do Vitest
└── package.json
```

---

## 🚀 Como Executar o Projeto

### Pré-requisitos
- Node.js v18 ou superior instalado.
- npm ou pnpm.

### 1. Clonar e Instalar Dependências
```bash
cd cobravia
npm install
```

### 2. Configurar e Sincronizar o Banco de Dados (SQLite)
```bash
npx prisma db push
npx prisma generate
```

### 3. Executar o Servidor de Desenvolvimento
```bash
npm run dev
```
Acesse a aplicação em seu navegador: **[http://localhost:3000](http://localhost:3000)** (ou via IP WSL2 `http://<seu-ip-wsl2>:3000`).

---

## 🧪 Suíte de Testes Automatizados

O sistema conta com **18 testes automatizados** (unitários e de integração de API) implementados com **Vitest**:

```bash
# Executar todos os testes
npm run test

# Executar com relatório de cobertura de código
npm run test:coverage
```

---

## 📦 Build para Produção

Para testar a compilação de produção e otimização do Next.js:

```bash
npm run build
npm run start
```

---

## 📄 Licença

Desenvolvido para ajudar microempreendedores a manterem suas contas em dia com facilidade e profissionalismo.
