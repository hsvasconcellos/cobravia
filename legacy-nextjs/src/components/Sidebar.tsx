"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  Receipt, 
  History, 
  Settings, 
  MailCheck
} from "lucide-react";
import { useState } from "react";

export function Sidebar() {
  const pathname = usePathname();
  const [cronTriggering, setCronTriggering] = useState(false);
  const [cronMessage, setCronMessage] = useState<string | null>(null);

  const navItems = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "Cobranças", href: "/cobrancas", icon: Receipt },
    { label: "Clientes", href: "/clientes", icon: Users },
    { label: "Logs de Envio", href: "/logs", icon: History },
    { label: "Configurações", href: "/configuracoes", icon: Settings },
  ];

  const handleManualCron = async () => {
    try {
      setCronTriggering(true);
      setCronMessage(null);
      const res = await fetch("/api/cron/send-emails", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setCronMessage(data.message || "Varredura executada!");
        setTimeout(() => setCronMessage(null), 5000);
      } else {
        setCronMessage("Erro ao disparar varredura.");
      }
    } catch (e) {
      setCronMessage("Erro de rede ao disparar.");
    } finally {
      setCronTriggering(false);
    }
  };

  return (
    <aside className="w-64 bg-white border-r border-slate-200/90 flex flex-col justify-between p-5 min-h-screen shadow-2xs">
      <div>
        {/* Brand with Logo */}
        <div className="pb-5 mb-6 border-b border-slate-100">
          <Link href="/" className="block">
            <img 
              src="/logo.png" 
              alt="Cobravia" 
              className="h-9 w-auto object-contain"
            />
          </Link>
        </div>

        {/* Nav Links */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all ${
                  isActive
                    ? "bg-teal-50/90 text-teal-800 font-bold border border-teal-200/80 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 font-semibold border border-transparent"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-teal-600" : "text-slate-400"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Manual Trigger Action Box */}
      <div className="bg-slate-50/90 border border-slate-200 rounded-2xl p-4 space-y-2.5 text-center shadow-2xs">
        <div className="flex items-center justify-center gap-1.5 text-xs text-teal-800 font-bold">
          <MailCheck className="w-4 h-4 text-teal-600" />
          <span>Motor de Lembretes</span>
        </div>
        <p className="text-xs text-slate-500 font-medium leading-snug">
          Varredura diária de cobranças a vencer e atrasadas.
        </p>
        <button
          onClick={handleManualCron}
          disabled={cronTriggering}
          className="w-full mt-1 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold py-2.5 px-3 rounded-xl transition-all shadow-xs shadow-teal-600/20 disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {cronTriggering ? "Executando..." : "Executar Varredura Agora"}
        </button>
        {cronMessage && (
          <p className="text-xs text-emerald-800 font-bold bg-emerald-50 p-2 rounded-xl border border-emerald-200">
            {cronMessage}
          </p>
        )}
      </div>
    </aside>
  );
}
