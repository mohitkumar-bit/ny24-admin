"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { api } from "@/lib/api";
import { setAuth } from "@/lib/auth";
import BrandIcon from "@/components/BrandIcon";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@gigseva.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await api<{
        success: boolean;
        token: string;
        admin: { id: string; name: string; email: string };
      }>("/admin/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      setAuth(data.token, data.admin);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-shell flex min-h-screen">
      <div className="hidden w-1/2 flex-col justify-between bg-gradient-to-br from-blue-600 to-blue-800 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <BrandIcon size="md" variant="light" />
          <div>
            <p className="text-xl font-bold">gigSEVA</p>
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-200">
              Admin Panel
            </p>
          </div>
        </div>
        <div>
          <h2 className="text-3xl font-bold leading-tight">
            Manage your platform with clarity and control.
          </h2>
          <p className="mt-4 max-w-md text-blue-100">
            Monitor users, workers, jobs, and verifications from one clean dashboard.
          </p>
        </div>
        <p className="text-sm text-blue-200">© gigSEVA Platform</p>
      </div>

      <div className="flex flex-1 items-center justify-center px-6">
        <div className="w-full max-w-md animate-fade-up">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-3">
              <BrandIcon size="sm" />
              <div>
                <p className="font-bold text-slate-900">gigSEVA</p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                  Admin Panel
                </p>
              </div>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-500">Sign in to your admin account</p>

          <form onSubmit={handleSubmit} className="panel-card mt-8 space-y-5 p-8">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field input-field--search"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field input-field--search"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full rounded-xl py-3 text-sm disabled:opacity-60">
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
