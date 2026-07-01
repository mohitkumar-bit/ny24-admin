"use client";

import { useEffect, useState } from "react";
import { getAdmin, type AdminUser } from "@/lib/auth";

export default function TopHeader() {
  const [admin, setAdmin] = useState<AdminUser | null>(null);

  useEffect(() => {
    setAdmin(getAdmin());
  }, []);

  const name = admin?.name || "Admin";
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-end border-b border-slate-200 bg-white/90 px-6 py-4 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="text-sm font-semibold text-slate-900">{name}</p>
          <p className="text-xs text-slate-500">Full Access Manager</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-sm font-bold text-white shadow-md shadow-blue-500/25">
          {initials}
        </div>
      </div>
    </header>
  );
}
