"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { ClientModal } from "@/components/ClientModal";
import { formatDocument } from "@/core/utils/formatters";
import { Plus, Search, Edit2, Trash2, Mail, Phone, FileText } from "lucide-react";

interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  document?: string | null;
  notes?: string | null;
  _count?: { charges: number };
}

export default function ClientesPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/clients");
      if (res.ok) setClients(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este cliente e todas as suas cobranças associadas?")) return;
    try {
      const res = await fetch(`/api/clients/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Cliente removido.");
        fetchClients();
      }
    } catch (e) {
      showToast("Erro ao remover cliente.");
    }
  };

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <Header title="Gestão de Clientes" subtitle="Cadastre seus clientes para associar cobranças e e-mails.">
          <button
            onClick={() => {
              setEditingClient(null);
              setIsModalOpen(true);
            }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-all shadow-md shadow-indigo-600/20 flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Novo Cliente
          </button>
        </Header>

        {toastMessage && (
          <div className="mb-6 p-4 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-sm font-semibold">
            {toastMessage}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-300 p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-slate-200 gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Buscar por nome ou e-mail..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-600"
              />
            </div>
          </div>

          {loading ? (
            <div className="text-center py-10 text-slate-500 text-sm font-medium">Carregando clientes...</div>
          ) : filteredClients.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-sm font-medium">Nenhum cliente cadastrado.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredClients.map((client) => (
                <div key={client.id} className="bg-white border border-slate-300 rounded-2xl p-5 hover:border-indigo-400 transition-all shadow-xs flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-extrabold text-base text-slate-900">{client.name}</h3>
                      <span className="text-xs bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-full border border-indigo-200">
                        {client._count?.charges || 0} cobranças
                      </span>
                    </div>

                    <div className="mt-3 space-y-1.5 text-xs text-slate-700 font-medium">
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-indigo-600" />
                        <span>{client.email}</span>
                      </div>
                      {client.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{client.phone}</span>
                        </div>
                      )}
                      {client.document && (
                        <div className="flex items-center gap-2">
                          <FileText className="w-3.5 h-3.5 text-amber-600" />
                          <span>{formatDocument(client.document)}</span>
                        </div>
                      )}
                    </div>

                    {client.notes && (
                      <p className="mt-3 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                        {client.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                    <button
                      onClick={() => {
                        setEditingClient(client);
                        setIsModalOpen(true);
                      }}
                      className="p-2 rounded-xl bg-slate-100 border border-slate-300 text-slate-600 hover:text-slate-900 hover:bg-slate-200 cursor-pointer"
                      title="Editar"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(client.id)}
                      className="p-2 rounded-xl bg-slate-100 border border-slate-300 text-slate-500 hover:text-rose-600 cursor-pointer"
                      title="Excluir"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <ClientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          showToast("Cliente salvo com sucesso!");
          fetchClients();
        }}
        initialData={editingClient}
      />
    </div>
  );
}
