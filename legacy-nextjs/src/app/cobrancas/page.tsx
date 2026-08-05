"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { ChargeModal } from "@/components/ChargeModal";
import { formatCurrency, formatDate } from "@/core/utils/formatters";
import { generateWhatsAppLink } from "@/core/utils/whatsapp";
import { Plus, Search, MessageSquare, Send, Check, Trash2, CheckCircle2, AlertTriangle } from "lucide-react";

interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
}

interface Charge {
  id: string;
  clientId: string;
  client: Client;
  description: string;
  amount: number;
  dueDate: string;
  status: "PENDING" | "PAID" | "OVERDUE" | "CANCELED";
  pixKey?: string | null;
}

export default function CobrancasPage() {
  const [charges, setCharges] = useState<Charge[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [cRes, clRes] = await Promise.all([fetch("/api/charges"), fetch("/api/clients")]);
      if (cRes.ok && clRes.ok) {
        setCharges(await cRes.json());
        setClients(await clRes.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleToggleStatus = async (charge: Charge) => {
    try {
      const newStatus = charge.status === "PAID" ? "PENDING" : "PAID";
      const res = await fetch(`/api/charges/${charge.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        showToast(newStatus === "PAID" ? "Cobrança paga!" : "Cobrança reaberta.");
        fetchData();
      }
    } catch (e) {
      showToast("Erro ao alterar status.");
    }
  };

  const handleSendManualEmail = async (charge: Charge) => {
    try {
      const res = await fetch(`/api/charges/${charge.id}/send-email`, { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        showToast(`E-mail disparado para ${charge.client.email}`);
      } else {
        showToast(data.error || "Erro ao disparar e-mail");
      }
    } catch (e) {
      showToast("Erro ao conectar com servidor.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Deseja realmente remover esta cobrança?")) return;
    try {
      const res = await fetch(`/api/charges/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Cobrança removida com sucesso.");
        fetchData();
      }
    } catch (e) {
      showToast("Erro ao remover.");
    }
  };

  const filteredCharges = charges.filter(
    (c) =>
      c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.client.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 font-sans">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <Header title="Gestão de Cobranças" subtitle="Cadastre e controle os prazos de pagamento de cada cobrança.">
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-all shadow-md shadow-teal-600/20 flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Nova Cobrança
          </button>
        </Header>

        {toastMessage && (
          <div className="mb-6 p-4 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-sm font-semibold">
            {toastMessage}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-slate-100 gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Buscar por descrição ou nome do cliente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-900 focus:outline-none focus:border-teal-600 font-medium"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-10 text-slate-500 text-sm font-semibold">Carregando...</div>
          ) : filteredCharges.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-sm font-medium">Nenhuma cobrança encontrada.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider border-b border-slate-200 bg-slate-50/60">
                    <th className="py-3 px-3">Cliente</th>
                    <th className="py-3 px-3">Descrição</th>
                    <th className="py-3 px-3">Valor</th>
                    <th className="py-3 px-3">Vencimento</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCharges.map((charge) => {
                    const waLink = charge.client.phone
                      ? generateWhatsAppLink({
                          phone: charge.client.phone,
                          clientName: charge.client.name,
                          description: charge.description,
                          amount: charge.amount,
                          dueDate: charge.dueDate,
                          pixKey: charge.pixKey,
                        })
                      : null;

                    return (
                      <tr key={charge.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-4 px-3 font-extrabold text-slate-900">{charge.client.name}</td>
                        <td className="py-4 px-3 text-slate-700 font-medium">
                          {charge.description}
                          {charge.pixKey && (
                            <span className="block text-xs text-teal-700 font-mono font-bold">PIX: {charge.pixKey}</span>
                          )}
                        </td>
                        <td className="py-4 px-3 font-black text-slate-900">{formatCurrency(charge.amount)}</td>
                        <td className="py-4 px-3 text-slate-700 font-semibold">{formatDate(charge.dueDate)}</td>
                        <td className="py-4 px-3">
                          {charge.status === "PAID" && (
                            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Pago
                            </span>
                          )}
                          {charge.status === "PENDING" && (
                            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-50 text-amber-800 border border-amber-200">
                              Pendente
                            </span>
                          )}
                          {charge.status === "OVERDUE" && (
                            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-rose-50 text-rose-700 border border-rose-200">
                              Vencido
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleToggleStatus(charge)}
                              title={charge.status === "PAID" ? "Reabrir" : "Marcar como Pago"}
                              className="p-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 hover:text-emerald-700 cursor-pointer"
                            >
                              <Check className="w-4 h-4" />
                            </button>

                            {waLink && (
                              <a
                                href={waLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="WhatsApp"
                                className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-600 hover:text-white cursor-pointer"
                              >
                                <MessageSquare className="w-4 h-4" />
                              </a>
                            )}

                            <button
                              onClick={() => handleSendManualEmail(charge)}
                              title="Disparar E-mail"
                              className="p-2 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 hover:bg-teal-600 hover:text-white cursor-pointer"
                            >
                              <Send className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleDelete(charge.id)}
                              title="Excluir"
                              className="p-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <ChargeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          showToast("Cobrança criada com sucesso!");
          fetchData();
        }}
        clients={clients}
      />
    </div>
  );
}
