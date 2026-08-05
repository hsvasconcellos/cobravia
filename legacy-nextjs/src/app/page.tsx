"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { StatCard } from "@/components/StatCard";
import { ClientModal } from "@/components/ClientModal";
import { ChargeModal } from "@/components/ChargeModal";
import { formatCurrency, formatDate } from "@/core/utils/formatters";
import { generateWhatsAppLink } from "@/core/utils/whatsapp";
import { 
  DollarSign, 
  CheckCircle2, 
  AlertTriangle, 
  Users, 
  Plus, 
  Send, 
  MessageSquare, 
  Check, 
  Trash2,
  Filter
} from "lucide-react";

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

export default function DashboardPage() {
  const [charges, setCharges] = useState<Charge[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [isChargeModalOpen, setIsChargeModalOpen] = useState(false);

  const [sendingEmailId, setSendingEmailId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [chargesRes, clientsRes] = await Promise.all([
        fetch(`/api/charges?status=${statusFilter}`),
        fetch("/api/clients"),
      ]);

      if (chargesRes.ok && clientsRes.ok) {
        setCharges(await chargesRes.json());
        setClients(await clientsRes.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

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
        showToast(newStatus === "PAID" ? "Cobrança marcada como PAGA!" : "Cobrança reaberta.");
        fetchData();
      }
    } catch (e) {
      showToast("Erro ao alterar status.");
    }
  };

  const handleSendManualEmail = async (charge: Charge) => {
    try {
      setSendingEmailId(charge.id);
      const res = await fetch(`/api/charges/${charge.id}/send-email`, {
        method: "POST",
      });

      const data = await res.json();
      if (res.ok) {
        showToast(`E-mail de cobrança disparado para ${charge.client.email}!`);
      } else {
        showToast(data.error || "Erro ao enviar e-mail.");
      }
    } catch (e) {
      showToast("Erro de conexão ao enviar e-mail.");
    } finally {
      setSendingEmailId(null);
    }
  };

  const handleDeleteCharge = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta cobrança?")) return;
    try {
      const res = await fetch(`/api/charges/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Cobrança removida com sucesso.");
        fetchData();
      }
    } catch (e) {
      showToast("Erro ao remover cobrança.");
    }
  };

  // Calculations for StatCards
  const totalPending = charges
    .filter((c) => c.status === "PENDING" || c.status === "OVERDUE")
    .reduce((acc, c) => acc + c.amount, 0);

  const totalPaid = charges
    .filter((c) => c.status === "PAID")
    .reduce((acc, c) => acc + c.amount, 0);

  const overdueCount = charges.filter((c) => c.status === "OVERDUE").length;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 font-sans">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        <Header title="Visão Geral de Cobranças" subtitle="Gerencie seus clientes, vencimentos e automação de lembretes.">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsClientModalOpen(true)}
              className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-bold px-4 py-2.5 rounded-xl text-sm transition-all shadow-2xs flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-slate-500" />
              Novo Cliente
            </button>
            <button
              onClick={() => setIsChargeModalOpen(true)}
              className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-4.5 py-2.5 rounded-xl text-sm transition-all shadow-md shadow-teal-600/20 flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nova Cobrança
            </button>
          </div>
        </Header>

        {/* Toast Alert */}
        {toastMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-teal-50 border border-teal-200 text-teal-900 text-sm font-bold flex items-center justify-between shadow-2xs">
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <StatCard
            title="Total A Receber"
            value={formatCurrency(totalPending)}
            subtitle="Cobranças pendentes e vencidas"
            icon={DollarSign}
            variant="teal"
          />
          <StatCard
            title="Total Recebido"
            value={formatCurrency(totalPaid)}
            subtitle="Cobranças liquidadas"
            icon={CheckCircle2}
            variant="emerald"
          />
          <StatCard
            title="Em Atraso"
            value={overdueCount}
            subtitle="Exigem atenção imediata"
            icon={AlertTriangle}
            variant="rose"
          />
          <StatCard
            title="Clientes Ativos"
            value={clients.length}
            subtitle="Cadastrados no Cobravia"
            icon={Users}
            variant="amber"
          />
        </div>

        {/* Charges Table Header & Filters */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-slate-100 gap-4 mb-5">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">Todas as Cobranças</h2>
              <p className="text-xs font-medium text-slate-500">Listagem de cobranças com ações de disparo e status</p>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 bg-slate-100/90 p-1.5 rounded-xl border border-slate-200">
              <Filter className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1" />
              {[
                { label: "Todas", value: "ALL" },
                { label: "Pendentes", value: "PENDING" },
                { label: "Vencidas", value: "OVERDUE" },
                { label: "Pagas", value: "PAID" },
              ].map((f) => (
                <button
                  key={f.value}
                  onClick={() => setStatusFilter(f.value)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    statusFilter === f.value
                      ? "bg-white text-teal-800 shadow-2xs border border-slate-200"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div className="text-center py-12 text-slate-500 text-sm font-semibold">Carregando cobranças...</div>
          ) : charges.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm font-medium">
              Nenhuma cobrança encontrada para este filtro.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider border-b border-slate-200 bg-slate-50/60">
                    <th className="py-3 px-3">Cliente</th>
                    <th className="py-3 px-3">Descrição</th>
                    <th className="py-3 px-3">Valor</th>
                    <th className="py-3 px-3">Vencimento</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Ações Rápidas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {charges.map((charge) => {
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
                        <td className="py-4 px-3">
                          <p className="font-extrabold text-slate-900">{charge.client.name}</p>
                          <p className="text-xs text-slate-500 font-medium">{charge.client.email}</p>
                        </td>

                        <td className="py-4 px-3 text-slate-700 font-medium">
                          {charge.description}
                          {charge.pixKey && (
                            <span className="block text-xs text-teal-700 font-mono mt-0.5 font-bold">
                              PIX: {charge.pixKey}
                            </span>
                          )}
                        </td>

                        <td className="py-4 px-3 font-black text-slate-900 text-base">
                          {formatCurrency(charge.amount)}
                        </td>

                        <td className="py-4 px-3 text-slate-700 font-semibold">
                          {formatDate(charge.dueDate)}
                        </td>

                        <td className="py-4 px-3">
                          {charge.status === "PAID" && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Pago
                            </span>
                          )}
                          {charge.status === "PENDING" && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-amber-50 text-amber-800 border border-amber-200">
                              Pendente
                            </span>
                          )}
                          {charge.status === "OVERDUE" && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-rose-50 text-rose-700 border border-rose-200">
                              <AlertTriangle className="w-3.5 h-3.5" /> Vencido
                            </span>
                          )}
                        </td>

                        <td className="py-4 px-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {/* Toggle Paid */}
                            <button
                              onClick={() => handleToggleStatus(charge)}
                              title={charge.status === "PAID" ? "Reabrir cobrança" : "Marcar como Pago"}
                              className={`p-2 rounded-xl transition-all border cursor-pointer ${
                                charge.status === "PAID"
                                  ? "bg-slate-100 border-slate-200 text-slate-500 hover:text-slate-900"
                                  : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-600 hover:text-white"
                              }`}
                            >
                              <Check className="w-4 h-4" />
                            </button>

                            {/* WhatsApp Button */}
                            {waLink && (
                              <a
                                href={waLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Enviar mensagem via WhatsApp Web"
                                className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-600 hover:text-white transition-all cursor-pointer"
                              >
                                <MessageSquare className="w-4 h-4" />
                              </a>
                            )}

                            {/* Manual Email Dispatch */}
                            <button
                              onClick={() => handleSendManualEmail(charge)}
                              disabled={sendingEmailId === charge.id}
                              title="Disparar E-mail de Lembrete Agora"
                              className="p-2 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 hover:bg-teal-600 hover:text-white transition-all disabled:opacity-50 cursor-pointer"
                            >
                              <Send className="w-4 h-4" />
                            </button>

                            {/* Delete */}
                            <button
                              onClick={() => handleDeleteCharge(charge.id)}
                              title="Excluir Cobrança"
                              className="p-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-300 transition-all cursor-pointer"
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

      {/* Modals */}
      <ClientModal
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        onSuccess={() => {
          showToast("Cliente cadastrado com sucesso!");
          fetchData();
        }}
      />

      <ChargeModal
        isOpen={isChargeModalOpen}
        onClose={() => setIsChargeModalOpen(false)}
        onSuccess={() => {
          showToast("Cobrança criada com sucesso!");
          fetchData();
        }}
        clients={clients}
      />
    </div>
  );
}
