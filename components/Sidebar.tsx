"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Briefcase,
  ChevronLeft,
  FolderTree,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  UserCog,
  Users,
  Flag,
  MessageSquare,
  Zap,
} from "lucide-react";
import { clearAuth } from "@/lib/auth";
import BrandIcon from "@/components/BrandIcon";

const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/users", label: "Users", icon: Users },
  { href: "/workers", label: "Workers", icon: UserCog },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/jobs", label: "Jobs", icon: Briefcase },
  { href: "/categories", label: "Categories", icon: FolderTree },
  { href: "/verifications", label: "Verifications", icon: ShieldCheck },
  { href: "/chat-reports", label: "Chat Reports", icon: Flag },
  // { href: "/chat-history", label: "Chat History", icon: MessageSquare },
  { href: "/subscriptions", label: "Subscriptions", icon: Zap },
];

type SidebarProps = {
  collapsed: boolean;
  onToggle: () => void;
};

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = () => {
    clearAuth();
    router.replace("/login");
  };

  return (
    <aside
      className={`sticky top-0 flex h-screen shrink-0 flex-col overflow-hidden border-r border-slate-200 bg-white transition-all duration-300 ${
        collapsed ? "w-[72px]" : "w-[240px]"
      }`}
    >
      <div className="flex items-center gap-3 px-5 py-6">
        <BrandIcon size="sm" />
        {!collapsed && (
          <div>
            <p className="text-base font-bold text-slate-900">gigSEVA</p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-blue-600">
              Admin Panel
            </p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {links.map((link) => {
          const active =
            pathname === link.href ||
            (link.href !== "/dashboard" && pathname.startsWith(`${link.href}/`));
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              title={collapsed ? link.label : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                active
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              } ${collapsed ? "justify-center" : ""}`}
            >
              <Icon
                className={`h-[18px] w-[18px] shrink-0 ${active ? "text-blue-600" : "text-slate-400"}`}
                strokeWidth={1.75}
              />
              {!collapsed && link.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 p-3">
        <button
          onClick={logout}
          title="Log out"
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-500 transition hover:bg-red-50 hover:text-red-600 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <LogOut className="h-[18px] w-[18px]" />
          {!collapsed && "Log out"}
        </button>
      </div>

      <button
        onClick={onToggle}
        className="absolute -right-3 top-8 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 shadow-sm transition hover:text-blue-600"
      >
        <ChevronLeft className={`h-3.5 w-3.5 transition-transform ${collapsed ? "rotate-180" : ""}`} />
      </button>
    </aside>
  );
}
