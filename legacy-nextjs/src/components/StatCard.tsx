import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  variant?: "teal" | "emerald" | "amber" | "rose";
}

export function StatCard({ title, value, subtitle, icon: Icon, variant = "teal" }: StatCardProps) {
  const variantStyles = {
    teal: "border-teal-200 text-teal-700 bg-teal-50/80",
    emerald: "border-emerald-200 text-emerald-700 bg-emerald-50/80",
    amber: "border-amber-200 text-amber-800 bg-amber-50/80",
    rose: "border-rose-200 text-rose-700 bg-rose-50/80",
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex items-center justify-between hover:border-slate-300 hover:shadow-xs transition-all">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">{title}</p>
        <h3 className="text-2xl font-black text-slate-900 mt-1.5">{value}</h3>
        {subtitle && <p className="text-xs text-slate-500 font-medium mt-1">{subtitle}</p>}
      </div>
      <div className={`p-3.5 rounded-xl border ${variantStyles[variant]}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
}
