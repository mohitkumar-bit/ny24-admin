"use client";

import { useState } from "react";
import { ChevronDown, Filter, RotateCcw, Search } from "lucide-react";

export type FilterField = {
  key: string;
  label: string;
  type?: "select" | "number" | "text";
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  options?: { label: string; value: string }[];
};

type FilterBarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filters?: FilterField[];
  onClear: () => void;
  total?: number;
  loading?: boolean;
  activeFilterCount?: number;
};

export default function FilterBar({
  search,
  onSearchChange,
  searchPlaceholder = "Search...",
  filters = [],
  onClear,
  total,
  loading,
  activeFilterCount = 0,
}: FilterBarProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="panel-card mb-4 overflow-hidden">
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="input-field input-field--search text-sm "
          />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {typeof total === "number" && (
            <span className="hidden text-sm text-slate-500 sm:inline">
              {loading ? "Loading..." : `${total} result${total === 1 ? "" : "s"}`}
            </span>
          )}

          {filters.length > 0 && (
            <button
              type="button"
              onClick={() => setOpen(!open)}
              className={`relative flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                open
                  ? "border-blue-200 bg-blue-50 text-blue-700"
                  : "border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:bg-blue-50/50"
              }`}
            >
              <Filter className="h-4 w-4" />
              Filters
              {activeFilterCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[10px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
              <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>
          )}

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onClear}
              title="Clear filters"
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          )}
        </div>
      </div>

      {open && filters.length > 0 && (
        <div className="animate-fade-in border-t border-slate-100 bg-slate-50/80 px-4 py-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filters.map((field) => (
              <div key={field.key}>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {field.label}
                </label>
                {field.type === "number" || field.type === "text" ? (
                  <input
                    type={field.type}
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                    placeholder={field.placeholder}
                    className="input-field text-sm"
                  />
                ) : (
                  <select
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                    className="input-field text-sm"
                  >
                    {(field.options || []).map((opt) => (
                      <option key={opt.value || "all"} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
