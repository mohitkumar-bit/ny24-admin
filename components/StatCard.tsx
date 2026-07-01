import { LucideIcon } from "lucide-react";
import AnimatedCounter from "./AnimatedCounter";

type StatCardProps = {
  label: string;
  value: number | string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  delay?: number;
};

export default function StatCard({
  label,
  value,
  icon: Icon,
  iconBg,
  iconColor,
  delay = 0,
}: StatCardProps) {
  const numeric = typeof value === "number";

  return (
    <div
      className="panel-card animate-fade-up p-5 transition-shadow hover:shadow-md"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="mb-4 flex items-start justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
          {label}
        </p>
        <div className={`rounded-lg p-2 ${iconBg}`}>
          <Icon className={`h-4 w-4 ${iconColor}`} strokeWidth={2} />
        </div>
      </div>
      <p className="text-3xl font-bold tracking-tight text-slate-900">
        {numeric ? <AnimatedCounter value={value} /> : value}
      </p>
    </div>
  );
}
