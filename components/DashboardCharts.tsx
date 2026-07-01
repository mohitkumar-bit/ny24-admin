"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type TrendPoint = { day: string; count: number };
type SplitPoint = { name: string; value: number; color?: string };

type DashboardChartsProps = {
  userTrend: TrendPoint[];
  jobTrend: TrendPoint[];
  userSplit: SplitPoint[];
  totalGrowth: number;
};

const DONUT_COLORS = ["#2563eb", "#8b5cf6", "#ec4899", "#f97316", "#10b981"];

const LightTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; name: string; color: string }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-lg">
      <p className="mb-1 text-xs font-medium text-slate-500">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="text-sm font-semibold text-slate-800">
          <span style={{ color: entry.color }}>{entry.name}: </span>
          {entry.value}
        </p>
      ))}
    </div>
  );
};

export default function DashboardCharts({
  userTrend,
  jobTrend,
  userSplit,
  totalGrowth,
}: DashboardChartsProps) {
  const growthData = userTrend.map((u, i) => ({
    day: u.day,
    users: u.count,
    jobs: jobTrend[i]?.count ?? 0,
    total: u.count + (jobTrend[i]?.count ?? 0),
  }));

  const splitData = userSplit.filter((d) => d.value > 0);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div
        className="chart-card animate-fade-up p-6 lg:col-span-2"
        style={{ animationDelay: "200ms" }}
      >
        <div className="mb-1 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Platform Growth Trend</h3>
            <p className="text-sm text-slate-500">Last 7 days activity</p>
          </div>
          <div className="mt-2 text-right sm:mt-0">
            <p className="text-2xl font-bold text-blue-600">
              {totalGrowth.toLocaleString()}
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Total New Activity
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/30 p-2">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={growthData}>
              <defs>
                <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="cyanGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<LightTooltip />} />
              <Area
                type="monotone"
                dataKey="users"
                name="Users"
                stroke="#2563eb"
                strokeWidth={2.5}
                fill="url(#blueGrad)"
                animationDuration={1600}
                animationEasing="ease-out"
              />
              <Area
                type="monotone"
                dataKey="jobs"
                name="Jobs"
                stroke="#06b6d4"
                strokeWidth={2}
                fill="url(#cyanGrad)"
                animationDuration={1800}
                animationEasing="ease-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="chart-card animate-fade-up p-6" style={{ animationDelay: "300ms" }}>
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900">User Diversity</h3>
          <p className="text-sm text-slate-500">Distribution by user type</p>
        </div>

        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={splitData.length ? splitData : [{ name: "No data", value: 1 }]}
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={78}
              paddingAngle={3}
              dataKey="value"
              animationDuration={1400}
              animationEasing="ease-out"
            >
              {(splitData.length ? splitData : [{ name: "No data", value: 1 }]).map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.color || DONUT_COLORS[i % DONUT_COLORS.length]}
                  stroke="white"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip content={<LightTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-2">
          {userSplit.map((item, i) => (
            <div key={item.name} className="flex items-center gap-2 text-xs text-slate-500">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: item.color || DONUT_COLORS[i] }}
              />
              <span className="font-medium text-slate-600">{item.name}</span>
              <span>({item.value})</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
