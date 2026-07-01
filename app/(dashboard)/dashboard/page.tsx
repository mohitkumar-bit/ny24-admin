"use client";

import { useEffect, useState } from "react";
import { Briefcase, ClipboardList, FolderTree, ShieldCheck, UserCheck, Users, Zap, FileText } from "lucide-react";
import { api } from "@/lib/api";
import { getToken } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import DashboardCharts from "@/components/DashboardCharts";

type Stats = {
  totalUsers: number;
  totalWorkers: number;
  totalJobs: number;
  openJobs: number;
  totalCategories: number;
  activeSubscriptions: number;
  pendingVerifications: number;
  totalApplications: number;
};

type Charts = {
  userTrend: Array<{ day: string; count: number }>;
  jobTrend: Array<{ day: string; count: number }>;
  userSplit: Array<{ name: string; value: number; color?: string }>;
};

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [charts, setCharts] = useState<Charts | null>(null);
  const [recentUsers, setRecentUsers] = useState<
    Array<{ _id: string; name: string; email: string; isWorker: boolean }>
  >([]);
  const [recentJobs, setRecentJobs] = useState<
    Array<{ _id: string; title: string; status: string; author?: { name: string } }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAllDetails, setShowAllDetails] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api<{
          stats: Stats & { totalCategories: number; activeSubscriptions: number };
          charts: Charts & Record<string, unknown>;
          recentUsers: typeof recentUsers;
          recentJobs: typeof recentJobs;
        }>("/admin/dashboard/stats", {}, getToken());
        setStats(data.stats);
        setCharts({
          userTrend: data.charts.userTrend,
          jobTrend: data.charts.jobTrend,
          userSplit: data.charts.userSplit,
        });
        setRecentUsers(data.recentUsers);
        setRecentJobs(data.recentJobs);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const growthTotal =
    (charts?.userTrend.reduce((s, d) => s + d.count, 0) ?? 0) +
    (charts?.jobTrend.reduce((s, d) => s + d.count, 0) ?? 0);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <PageHeader
        title="Dashboard Overview"
        description="Real-time platform insights and management"
        showLive
        showDetailsButton
        detailsExpanded={showAllDetails}
        onDetailsClick={() => setShowAllDetails((prev) => !prev)}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="panel-card h-[120px] skeleton" />
          ))
        ) : (
          <>
            <StatCard
              label="Total Users"
              value={stats?.totalUsers ?? 0}
              icon={Users}
              iconBg="bg-violet-100"
              iconColor="text-violet-600"
              delay={0}
            />
            <StatCard
              label="Total Workers"
              value={stats?.totalWorkers ?? 0}
              icon={UserCheck}
              iconBg="bg-emerald-100"
              iconColor="text-emerald-600"
              delay={80}
            />
            <StatCard
              label="Pending Verifications"
              value={stats?.pendingVerifications ?? 0}
              icon={ShieldCheck}
              iconBg="bg-orange-100"
              iconColor="text-orange-500"
              delay={160}
            />
            <StatCard
              label="Total Jobs"
              value={stats?.totalJobs ?? 0}
              icon={Briefcase}
              iconBg="bg-blue-100"
              iconColor="text-blue-600"
              delay={240}
            />
            {showAllDetails && (
              <>
                <StatCard
                  label="Open Jobs"
                  value={stats?.openJobs ?? 0}
                  icon={ClipboardList}
                  iconBg="bg-cyan-100"
                  iconColor="text-cyan-600"
                  delay={320}
                />
                <StatCard
                  label="Total Applications"
                  value={stats?.totalApplications ?? 0}
                  icon={FileText}
                  iconBg="bg-pink-100"
                  iconColor="text-pink-600"
                  delay={400}
                />
                <StatCard
                  label="Active Subscriptions"
                  value={stats?.activeSubscriptions ?? 0}
                  icon={Zap}
                  iconBg="bg-amber-100"
                  iconColor="text-amber-600"
                  delay={480}
                />
                <StatCard
                  label="Total Categories"
                  value={stats?.totalCategories ?? 0}
                  icon={FolderTree}
                  iconBg="bg-indigo-100"
                  iconColor="text-indigo-600"
                  delay={560}
                />
              </>
            )}
          </>
        )}
      </div>

      {charts && !loading && (
        <DashboardCharts
          userTrend={charts.userTrend}
          jobTrend={charts.jobTrend}
          userSplit={charts.userSplit}
          totalGrowth={growthTotal}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel-card animate-fade-up p-6" style={{ animationDelay: "400ms" }}>
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-violet-100 p-2">
              <Users className="h-4 w-4 text-violet-600" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Recent Users</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {recentUsers.map((user) => (
              <div key={user._id} className="flex items-center justify-between py-3 first:pt-0">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{user.name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    user.isWorker
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {user.isWorker ? "Worker" : "User"}
                </span>
              </div>
            ))}
            {!recentUsers.length && !loading && (
              <p className="py-6 text-center text-sm text-slate-400">No users yet</p>
            )}
          </div>
        </section>

        <section className="panel-card animate-fade-up p-6" style={{ animationDelay: "480ms" }}>
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2">
              <ClipboardList className="h-4 w-4 text-blue-600" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Recent Jobs</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {recentJobs.map((job) => (
              <div key={job._id} className="flex items-center justify-between py-3 first:pt-0">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{job.title}</p>
                  <p className="text-xs text-slate-500">{job.author?.name || "Unknown"}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                    job.status === "open"
                      ? "bg-emerald-50 text-emerald-700"
                      : job.status === "in-progress"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {job.status}
                </span>
              </div>
            ))}
            {!recentJobs.length && !loading && (
              <p className="py-6 text-center text-sm text-slate-400">No jobs yet</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
