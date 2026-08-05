"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { Save, Key, Server, Eye, FileCode } from "lucide-react";
import { DEFAULT_EMAIL_TEMPLATE, compileTemplate } from "@/core/utils/templateCompiler";
import { formatCurrency, formatDate } from "@/core/utils/formatters";

export default function SettingsPage() {
  const [formData, setFormData] = useState({
    provider: "smtp",
    senderName: "Cobravia",
    senderEmail: "cobrancas@cobravia.com",
    smtpHost: "",
    smtpPort: 587,
    smtpUser: "",
    smtpPass: "",
    smtpSecure: false,
    resendApiKey: "",
    subjectBefore: "Lembrete: Sua cobrança vence em breve - {descricao}",
    subjectDue: "Aviso: Sua cobrança vence HOJE - {descricao}",
    subjectAfter: "Cobrança em atraso: {descricao}",
    templateHtml: DEFAULT_EMAIL_TEMPLATE,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"credentials" | "templates" | "preview">("credentials");

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        setFormData({
          provider: data.provider || "smtp",
          senderName: data.senderName || "Cobravia",
          senderEmail: data.senderEmail || "cobrancas@cobravia.com",
          smtpHost: data.smtpHost || "",
          smtpPort: data.smtpPort || 587,
          smtpUser: data.smtpUser || "",
          smtpPass: data.smtpPass || "",
          smtpSecure: data.smtpSecure || false,
          resendApiKey: data.resendApiKey || "",
          subjectBefore: data.subjectBefore || "Lembrete: Sua cobrança vence em breve - {descricao}",
          subjectDue: data.subjectDue || "Aviso: Sua cobrança vence HOJE - {descricao}",
          subjectAfter: data.subjectAfter || "Cobrança em atraso: {descricao}",
          templateHtml: data.templateHtml || DEFAULT_EMAIL_TEMPLATE,
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setToastMessage("Configurações salvas com sucesso!");
        setTimeout(() => setToastMessage(null), 4000);
      }
    } catch (e) {
      setToastMessage("Erro ao salvar configurações.");
    } finally {
      setSaving(false);
    }
  };

  // Preview compiled HTML live
  const previewHtml = compileTemplate(formData.templateHtml || DEFAULT_EMAIL_TEMPLATE, {
    nome_cliente: "João da Silva",
    descricao: "Consultoria Mensal TI",
    valor: formatCurrency(250.00),
    data_vencimento: formatDate("2026-08-15"),
    chave_pix: "123.456.789-00",
    bloco_pix: `<div style="background: #eff6ff; border: 1px dashed #3b82f6; padding: 15px; border-radius: 8px; text-align: center; margin-top: 20px;"><span>Chave PIX para pagamento:</span><div style="font-family: monospace; font-size: 16px; font-weight: bold; color: #1d4ed8; word-break: break-all; margin-top: 5px;">123.456.789-00</div></div>`,
    nome_empresa: formData.senderName || "Cobravia",
  });

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <Header title="Configurações de E-mail" subtitle="Configure o provedor SMTP / Resend e personalize os modelos de e-mail.">
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-md shadow-indigo-600/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? "Salvando..." : "Salvar Configurações"}
          </button>
        </Header>

        {toastMessage && (
          <div className="mb-6 p-4 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-sm font-semibold">
            {toastMessage}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-300 pb-3 mb-6">
          <button
            onClick={() => setActiveTab("credentials")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === "credentials"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                : "text-slate-600 hover:text-slate-900 bg-white border border-slate-300"
            }`}
          >
            <Server className="w-4 h-4" />
            Credenciais SMTP / Resend
          </button>

          <button
            onClick={() => setActiveTab("templates")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === "templates"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                : "text-slate-600 hover:text-slate-900 bg-white border border-slate-300"
            }`}
          >
            <FileCode className="w-4 h-4" />
            Assuntos e Modelo HTML
          </button>

          <button
            onClick={() => setActiveTab("preview")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === "preview"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                : "text-slate-600 hover:text-slate-900 bg-white border border-slate-300"
            }`}
          >
            <Eye className="w-4 h-4" />
            Preview ao Vivo
          </button>
        </div>

        {/* Content Tabs */}
        {loading ? (
          <div className="text-center py-12 text-slate-500 font-medium">Carregando configurações...</div>
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            {/* TAB 1: CREDENTIALS */}
            {activeTab === "credentials" && (
              <div className="bg-white rounded-2xl border border-slate-300 p-6 shadow-xs space-y-6">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">Provedor de E-mail</label>
                  <div className="grid grid-cols-2 gap-4 max-w-md">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, provider: "smtp" })}
                      className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                        formData.provider === "smtp"
                          ? "bg-indigo-50 border-indigo-500 text-indigo-900"
                          : "bg-white border-slate-300 text-slate-600 hover:border-slate-400"
                      }`}
                    >
                      <Server className="w-5 h-5 text-indigo-600" />
                      <div>
                        <p className="font-extrabold text-sm">SMTP Próprio</p>
                        <p className="text-xs text-slate-500 font-medium">Gmail, Outlook, Hostinger</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, provider: "resend" })}
                      className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                        formData.provider === "resend"
                          ? "bg-indigo-50 border-indigo-500 text-indigo-900"
                          : "bg-white border-slate-300 text-slate-600 hover:border-slate-400"
                      }`}
                    >
                      <Key className="w-5 h-5 text-indigo-600" />
                      <div>
                        <p className="font-extrabold text-sm">Resend API</p>
                        <p className="text-xs text-slate-500 font-medium">API Transacional</p>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-200">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nome do Remetente</label>
                    <input
                      type="text"
                      value={formData.senderName}
                      onChange={(e) => setFormData({ ...formData, senderName: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">E-mail do Remetente</label>
                    <input
                      type="email"
                      value={formData.senderEmail}
                      onChange={(e) => setFormData({ ...formData, senderEmail: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-600"
                    />
                  </div>
                </div>

                {formData.provider === "resend" ? (
                  <div className="pt-4 border-t border-slate-200">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Chave da API Resend (re_...)</label>
                    <input
                      type="password"
                      placeholder="re_123456789..."
                      value={formData.resendApiKey}
                      onChange={(e) => setFormData({ ...formData, resendApiKey: e.target.value })}
                      className="w-full max-w-md bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-600 font-mono"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-200">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Host SMTP</label>
                      <input
                        type="text"
                        placeholder="smtp.gmail.com"
                        value={formData.smtpHost}
                        onChange={(e) => setFormData({ ...formData, smtpHost: e.target.value })}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Porta SMTP</label>
                      <input
                        type="number"
                        placeholder="587"
                        value={formData.smtpPort}
                        onChange={(e) => setFormData({ ...formData, smtpPort: parseInt(e.target.value) || 587 })}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Usuário SMTP</label>
                      <input
                        type="text"
                        placeholder="seu-email@gmail.com"
                        value={formData.smtpUser}
                        onChange={(e) => setFormData({ ...formData, smtpUser: e.target.value })}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Senha de App / SMTP</label>
                      <input
                        type="password"
                        placeholder="••••••••••••"
                        value={formData.smtpPass}
                        onChange={(e) => setFormData({ ...formData, smtpPass: e.target.value })}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: TEMPLATES & SUBJECTS */}
            {activeTab === "templates" && (
              <div className="bg-white rounded-2xl border border-slate-300 p-6 shadow-xs space-y-6">
                <div className="space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-900">Assuntos dos E-mails de Lembrete</h3>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Antes do Vencimento</label>
                    <input
                      type="text"
                      value={formData.subjectBefore}
                      onChange={(e) => setFormData({ ...formData, subjectBefore: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">No Dia do Vencimento</label>
                    <input
                      type="text"
                      value={formData.subjectDue}
                      onChange={(e) => setFormData({ ...formData, subjectDue: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Em Atraso (Pós-Vencimento)</label>
                    <input
                      type="text"
                      value={formData.subjectAfter}
                      onChange={(e) => setFormData({ ...formData, subjectAfter: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-600"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Modelo HTML do E-mail (Tags: <code className="text-indigo-700">{"{nome_cliente}"}</code>, <code className="text-indigo-700">{"{descricao}"}</code>, <code className="text-indigo-700">{"{valor}"}</code>, <code className="text-indigo-700">{"{data_vencimento}"}</code>, <code className="text-indigo-700">{"{chave_pix}"}</code>)
                  </label>
                  <textarea
                    rows={12}
                    value={formData.templateHtml}
                    onChange={(e) => setFormData({ ...formData, templateHtml: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl p-3.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-600 resize-y"
                  />
                </div>
              </div>
            )}

            {/* TAB 3: LIVE PREVIEW */}
            {activeTab === "preview" && (
              <div className="bg-white rounded-2xl border border-slate-300 p-6 shadow-xs space-y-4">
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-indigo-600" />
                  Visualização em Tempo Real do E-mail
                </h3>
                <div className="bg-slate-100 rounded-xl overflow-hidden shadow-inner border border-slate-300 p-2 min-h-[450px]">
                  <iframe
                    title="Live Preview"
                    srcDoc={previewHtml}
                    className="w-full h-[500px] border-none"
                  />
                </div>
              </div>
            )}
          </form>
        )}
      </main>
    </div>
  );
}
