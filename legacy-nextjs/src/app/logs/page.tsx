"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { CheckCircle2, XCircle, RefreshCw } from "lucide-react";

interface NotificationLog {
  id: string;
  recipientEmail: string;
  recipientName: string;
  subject: string;
  triggerType: string;
  status: "SENT" | "FAILED";
  errorMessage?: string | null;
  sentAt: string;
}

export default function LogsPage() {
  const [logs, setLogs] = useState<NotificationLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/logs");
      if (res.ok) setLogs(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const triggerLabels: Record<string, string> = {
    BEFORE_DUE: "Pré-Vencimento",
    ON_DUE: "Dia do Vencimento",
    AFTER_DUE: "Pós-Vencimento (Atraso)",
    MANUAL: "Disparo Manual",
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <Header title="Histórico de Envios" subtitle="Registro em tempo real de todos os e-mails disparados pelo sistema.">
          <button
            onClick={fetchLogs}
            className="bg-white hover:bg-slate-100 text-slate-700 font-bold px-4 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2 cursor-pointer border border-slate-300 shadow-xs"
          >
            <RefreshCw className="w-4 h-4 text-slate-500" />
            Atualizar Logs
          </button>
        </Header>

        <div className="bg-white rounded-2xl border border-slate-300 p-6 shadow-xs">
          {loading ? (
            <div className="text-center py-10 text-slate-500 text-sm font-medium">Carregando logs...</div>
          ) : logs.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-sm font-medium">
              Nenhum log de disparo registrado até o momento.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="text-xs font-extrabold uppercase text-slate-500 border-b border-slate-200 bg-slate-50/50">
                    <th className="py-3 px-3">Data / Hora</th>
                    <th className="py-3 px-3">Destinatário</th>
                    <th className="py-3 px-3">Assunto</th>
                    <th className="py-3 px-3">Gatilho</th>
                    <th className="py-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-3 text-xs text-slate-600 font-mono font-semibold">
                        {new Date(log.sentAt).toLocaleString("pt-BR")}
                      </td>

                      <td className="py-4 px-3">
                        <p className="font-bold text-slate-900">{log.recipientName}</p>
                        <p className="text-xs text-slate-500 font-medium">{log.recipientEmail}</p>
                      </td>

                      <td className="py-4 px-3 text-slate-700 font-medium max-w-xs truncate">{log.subject}</td>

                      <td className="py-4 px-3">
                        <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-bold border border-slate-300">
                          {triggerLabels[log.triggerType] || log.triggerType}
                        </span>
                      </td>

                      <td className="py-4 px-3">
                        {log.status === "SENT" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Enviado
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-rose-50 text-rose-700 border border-rose-300" title={log.errorMessage || ""}>
                            <XCircle className="w-3.5 h-3.5" /> Falhou
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
