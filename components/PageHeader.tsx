import { Activity } from "lucide-react";

type PageHeaderProps = {
  title: string;
  description?: string;
  action?: React.ReactNode;
  showLive?: boolean;
  showDetailsButton?: boolean;
  detailsExpanded?: boolean;
  onDetailsClick?: () => void;
};

export default function PageHeader({
  title,
  description,
  action,
  showLive,
  showDetailsButton,
  detailsExpanded,
  onDetailsClick,
}: PageHeaderProps) {
  return (
    <div className="animate-fade-up mb-8 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {showDetailsButton && (
          <button
            type="button"
            onClick={onDetailsClick}
            className="btn-outline flex items-center gap-2 rounded-xl px-4 py-2 text-sm"
          >
            <Activity className="h-4 w-4" />
            {detailsExpanded ? "Hide Details" : "Show All Details"}
          </button>
        )}
        {showLive && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 animate-pulse-dot rounded-full bg-emerald-500" />
            </span>
            <span className="text-xs font-semibold text-emerald-700">Live</span>
          </div>
        )}
        {action}
      </div>
    </div>
  );
}
