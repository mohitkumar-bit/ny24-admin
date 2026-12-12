import { Ban, Check, LucideIcon, Pencil, Trash2, XCircle } from "lucide-react";

type Props = {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
};

export function PrimaryButton({ children, onClick, className = "" }: Props) {
  return (
    <button onClick={onClick} className={`btn-primary rounded-xl px-4 py-2 text-sm ${className}`}>
      {children}
    </button>
  );
}

export function TableWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="panel-card overflow-hidden">
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

export function TableSerialNo({ number }: { number: number }) {
  return (
    <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-slate-100 px-1.5 text-xs font-bold text-slate-500">
      {number}
    </span>
  );
}

export function IconCell({
  icon: Icon,
  children,
  tone = "slate",
}: {
  icon: LucideIcon;
  children: React.ReactNode;
  tone?: "blue" | "violet" | "emerald" | "amber" | "cyan" | "slate" | "orange";
}) {
  const tones = {
    blue: "bg-blue-50 text-blue-600",
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    cyan: "bg-cyan-50 text-cyan-600",
    orange: "bg-orange-50 text-orange-600",
    slate: "bg-slate-100 text-slate-500",
  };

  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${tones[tone]}`}>
        <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
      </span>
      <span className="min-w-0 flex-1 overflow-hidden">{children}</span>
    </div>
  );
}

export function rowSerial(page: number, limit: number, index: number) {
  return (page - 1) * limit + index + 1;
}

export function ActionButtons({
  onEdit,
  onDelete,
  onBlock,
  isBlocked,
}: {
  onEdit: () => void;
  onDelete: () => void;
  onBlock?: () => void;
  isBlocked?: boolean;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={onEdit}
        title="Edit"
        className="group flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-blue-50 text-blue-600 transition hover:border-blue-200 hover:bg-blue-100 hover:shadow-sm"
      >
        <Pencil className="h-3.5 w-3.5 transition group-hover:scale-110" />
      </button>
      {onBlock ? (
        <button
          type="button"
          onClick={onBlock}
          title={isBlocked ? "Unblock" : "Block"}
          className={`group flex h-8 w-8 items-center justify-center rounded-lg border transition hover:shadow-sm ${
            isBlocked
              ? "border-emerald-100 bg-emerald-50 text-emerald-600 hover:border-emerald-200 hover:bg-emerald-100"
              : "border-amber-100 bg-amber-50 text-amber-600 hover:border-amber-200 hover:bg-amber-100"
          }`}
        >
          <Ban className="h-3.5 w-3.5 transition group-hover:scale-110" />
        </button>
      ) : null}
      <button
        type="button"
        onClick={onDelete}
        title="Delete"
        className="group flex h-8 w-8 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-red-500 transition hover:border-red-200 hover:bg-red-100 hover:shadow-sm"
      >
        <Trash2 className="h-3.5 w-3.5 transition group-hover:scale-110" />
      </button>
    </div>
  );
}

export function VerificationActions({
  onApprove,
  onReject,
  approveDisabled,
  disabled,
}: {
  onApprove: () => void;
  onReject: () => void;
  approveDisabled?: boolean;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-nowrap items-center gap-1">
      <button
        type="button"
        onClick={onApprove}
        disabled={approveDisabled || disabled}
        title="Approve verification"
        className="group inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-gradient-to-b from-emerald-50 to-white px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 shadow-sm transition hover:border-emerald-300 hover:from-emerald-100 hover:to-emerald-50 hover:shadow disabled:cursor-not-allowed disabled:opacity-40"
      >
        <span className="flex h-4 w-4 items-center justify-center rounded-md bg-emerald-100 text-emerald-600 transition group-hover:scale-105 group-disabled:scale-100">
          <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
        </span>
        Approve
      </button>
      <button
        type="button"
        onClick={onReject}
        disabled={disabled}
        title="Reject verification"
        className="group inline-flex items-center gap-1 rounded-lg border border-red-200 bg-gradient-to-b from-red-50 to-white px-1.5 py-0.5 text-[11px] font-semibold text-red-600 shadow-sm transition hover:border-red-300 hover:from-red-100 hover:to-red-50 hover:shadow disabled:cursor-not-allowed disabled:opacity-40"
      >
        <span className="flex h-4 w-4 items-center justify-center rounded-md bg-red-100 text-red-500 transition group-hover:scale-105 group-disabled:scale-100">
          <XCircle className="h-2.5 w-2.5" strokeWidth={2.5} />
        </span>
        Reject
      </button>
    </div>
  );
}

/** @deprecated Use ActionButtons instead */
export function ActionLink({
  onClick,
  variant = "edit",
  children,
}: {
  onClick: () => void;
  variant?: "edit" | "delete";
  children: React.ReactNode;
}) {
  const colors =
    variant === "delete"
      ? "text-red-500 hover:text-red-600"
      : "text-blue-600 hover:text-blue-700";
  return (
    <button onClick={onClick} className={`text-sm font-semibold transition ${colors}`}>
      {children}
    </button>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
      {message}
    </div>
  );
}
