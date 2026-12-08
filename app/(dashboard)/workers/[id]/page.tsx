"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Clock, IndianRupee, MapPin, Tags, User } from "lucide-react";
import { api } from "@/lib/api";
import { getToken } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import { ErrorBanner, IconCell, TableWrapper } from "@/components/ui";

type WorkerDetail = {
  _id: string;
  title: string;
  description?: string;
  hourlyRate: number;
  experience: number;
  availability: boolean;
  isVerified?: boolean;
  rating?: number;
  totalReviews?: number;
  age?: number;
  gender?: string;
  images?: string[];
  createdAt?: string;
  updatedAt?: string;
  user?: { _id: string; name: string; email: string; phone?: string; isVerified?: boolean };
  skills?: { _id: string; name: string }[];
  location?: {
    address?: string;
    city?: string;
    district?: string;
    state?: string;
    pincode?: string;
    coordinates?: number[];
  };
};

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[140px_1fr] gap-3 border-b border-slate-100 py-3 text-sm last:border-b-0">
      <dt className="font-semibold text-slate-500">{label}</dt>
      <dd className="min-w-0 break-words text-slate-800">{value || "—"}</dd>
    </div>
  );
}

export default function WorkerDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const workerId = params?.id;
  const [worker, setWorker] = useState<WorkerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!workerId) return;
    setLoading(true);
    setError("");
    try {
      const data = await api<{ worker: WorkerDetail }>(`/admin/workers/${workerId}`, {}, getToken());
      setWorker(data.worker);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load worker profile");
      setWorker(null);
    } finally {
      setLoading(false);
    }
  }, [workerId]);

  useEffect(() => {
    load();
  }, [load]);

  const locationLabel = worker?.location
    ? [worker.location.address, worker.location.city, worker.location.district, worker.location.state, worker.location.pincode]
        .filter(Boolean)
        .join(", ")
    : "";

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      </div>

      <PageHeader
        title="Worker Profile"
        description={worker ? worker.title : "Loading worker details"}
      />

      <ErrorBanner message={error} />

      {loading ? (
        <div className="panel-card px-5 py-12 text-center text-sm text-slate-400">Loading worker profile...</div>
      ) : !worker ? (
        <div className="panel-card px-5 py-12 text-center text-sm text-slate-400">Worker profile not found.</div>
      ) : (
        <div className="space-y-4">
          <TableWrapper>
            <div className="px-5 py-2">
              <h3 className="mb-1 pt-3 text-sm font-bold uppercase tracking-wide text-slate-400">Profile</h3>
              <dl>
                <DetailRow label="Profile ID" value={<span className="font-mono text-xs">{worker._id}</span>} />
                <DetailRow label="Title" value={worker.title} />
                <DetailRow label="Description" value={worker.description} />
                <DetailRow
                  label="Hourly Rate"
                  value={
                    <IconCell icon={IndianRupee} tone="emerald">
                      ₹{worker.hourlyRate}/hr
                    </IconCell>
                  }
                />
                <DetailRow
                  label="Experience"
                  value={
                    <IconCell icon={Clock} tone="amber">
                      {worker.experience} yrs
                    </IconCell>
                  }
                />
                <DetailRow
                  label="Skills"
                  value={
                    <IconCell icon={Tags} tone="cyan">
                      {worker.skills?.map((s) => s.name).join(", ") || "—"}
                    </IconCell>
                  }
                />
                <DetailRow label="Available" value={worker.availability ? "Yes" : "No"} />
                <DetailRow label="Verified" value={worker.isVerified ? "Yes" : "No"} />
                <DetailRow label="Rating" value={`${worker.rating ?? 0} (${worker.totalReviews ?? 0} reviews)`} />
                <DetailRow label="Age" value={worker.age} />
                <DetailRow label="Gender" value={worker.gender} />
                <DetailRow
                  label="Location"
                  value={
                    locationLabel ? (
                      <IconCell icon={MapPin} tone="orange">
                        {locationLabel}
                      </IconCell>
                    ) : (
                      "—"
                    )
                  }
                />
                <DetailRow
                  label="Created"
                  value={worker.createdAt ? new Date(worker.createdAt).toLocaleString() : "—"}
                />
                <DetailRow
                  label="Updated"
                  value={worker.updatedAt ? new Date(worker.updatedAt).toLocaleString() : "—"}
                />
              </dl>
            </div>
          </TableWrapper>

          <TableWrapper>
            <div className="px-5 py-2">
              <h3 className="mb-1 pt-3 text-sm font-bold uppercase tracking-wide text-slate-400">Linked User</h3>
              <dl>
                <DetailRow
                  label="Name"
                  value={
                    worker.user ? (
                      <IconCell icon={User} tone="blue">
                        {worker.user.name}
                      </IconCell>
                    ) : (
                      "—"
                    )
                  }
                />
                <DetailRow label="Email" value={worker.user?.email} />
                <DetailRow label="Phone" value={worker.user?.phone} />
                <DetailRow
                  label="User ID"
                  value={
                    worker.user?._id ? (
                      <Link href="/users" className="font-mono text-xs text-blue-600 hover:underline">
                        {worker.user._id}
                      </Link>
                    ) : (
                      "—"
                    )
                  }
                />
              </dl>
            </div>
          </TableWrapper>

          {worker.images?.length ? (
            <TableWrapper>
              <div className="px-5 py-4">
                <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-400">Work Images</h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {worker.images.map((src) => (
                    <a key={src} href={src} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border border-slate-200">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="Work" className="h-32 w-full object-cover" />
                    </a>
                  ))}
                </div>
              </div>
            </TableWrapper>
          ) : null}

          <div className="flex gap-2">
            <Link
              href="/workers"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              All Workers
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
