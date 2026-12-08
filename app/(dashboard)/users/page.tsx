"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Mail, Phone, User } from "lucide-react";
import { api } from "@/lib/api";
import { buildQuery } from "@/lib/buildQuery";
import { getToken } from "@/lib/auth";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import FilterBar from "@/components/FilterBar";
import TablePagination from "@/components/TablePagination";
import EmptyState from "@/components/EmptyState";
import { ActionButtons, ErrorBanner, IconCell, PrimaryButton, rowSerial, TableSerialNo, TableWrapper } from "@/components/ui";

type User = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  isWorker: boolean;
  isVerified: boolean;
  isBlocked?: boolean;
  /** True when a WorkerProfile document exists for this user */
  hasWorkerProfile?: boolean;
  bio?: string;
  profilePicture?: string | null;
  language?: string;
  location?: {
    address?: string;
    city?: string;
    district?: string;
    state?: string;
    pincode?: string;
  };
  accountBlockReason?: string | null;
  accountBlockedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  subscription?: { _id: string; name?: string; planType?: string; price?: number } | string | null;
};

type WorkerProfileSummary = {
  _id: string;
  title?: string;
  hourlyRate?: number;
  experience?: number;
  availability?: boolean;
  isVerified?: boolean;
  skills?: { _id: string; name: string }[];
};

const emptyForm = {
  name: "",
  email: "",
  password: "",
  phone: "",
  isWorker: false,
  isVerified: false,
  bio: "",
};

const LIMIT = 15;

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [verifiedFilter, setVerifiedFilter] = useState("");
  const [blockedFilter, setBlockedFilter] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailUser, setDetailUser] = useState<User | null>(null);
  const [detailWorker, setDetailWorker] = useState<WorkerProfileSummary | null>(null);

  const debouncedSearch = useDebouncedValue(search);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = buildQuery({
        search: debouncedSearch,
        isWorker: typeFilter,
        isVerified: verifiedFilter,
        isBlocked: blockedFilter,
        page,
        limit: LIMIT,
      });
      const data = await api<{ users: User[]; total: number }>(`/admin/users${qs}`, {}, getToken());
      setUsers(data.users);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, typeFilter, verifiedFilter, blockedFilter, page]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, typeFilter, verifiedFilter, blockedFilter]);

  const clearFilters = () => {
    setTypeFilter("");
    setVerifiedFilter("");
    setBlockedFilter("");
    setPage(1);
  };

  const activeFilterCount = [typeFilter, verifiedFilter, blockedFilter].filter(Boolean).length;

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (user: User) => {
    setEditing(user);
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      phone: user.phone || "",
      isWorker: user.isWorker,
      isVerified: user.isVerified,
      bio: user.bio || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        const body: Record<string, unknown> = { ...form };
        if (!body.password) delete body.password;
        await api(`/admin/users/${editing._id}`, { method: "PUT", body: JSON.stringify(body) }, getToken());
      } else {
        await api("/admin/users", { method: "POST", body: JSON.stringify(form) }, getToken());
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this user?")) return;
    try {
      await api(`/admin/users/${id}`, { method: "DELETE" }, getToken());
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const handleToggleBlock = async (user: User) => {
    const nextBlocked = !user.isBlocked;
    const action = nextBlocked ? "Block" : "Unblock";
    if (!confirm(`${action} ${user.name || "this user"}?`)) return;

    try {
      await api(
        `/admin/users/${user._id}/block`,
        {
          method: "PATCH",
          body: JSON.stringify({
            blocked: nextBlocked,
            reason: nextBlocked ? "Blocked by admin" : undefined,
          }),
        },
        getToken()
      );
      load();
      if (detailUser?._id === user._id) {
        setDetailUser((prev) => (prev ? { ...prev, isBlocked: nextBlocked } : prev));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : `${action} failed`);
    }
  };

  const openDetail = async (user: User) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailUser(user);
    setDetailWorker(null);
    setError("");
    try {
      const data = await api<{ user: User; workerProfile: WorkerProfileSummary | null }>(
        `/admin/users/${user._id}`,
        {},
        getToken()
      );
      setDetailUser({
        ...data.user,
        hasWorkerProfile: !!data.workerProfile?._id,
      });
      setDetailWorker(data.workerProfile || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load user details");
    } finally {
      setDetailLoading(false);
    }
  };

  const locationLabel = detailUser?.location
    ? [
        detailUser.location.address,
        detailUser.location.city,
        detailUser.location.district,
        detailUser.location.state,
        detailUser.location.pincode,
      ]
        .filter(Boolean)
        .join(", ")
    : "";

  const subscriptionLabel =
    detailUser?.subscription && typeof detailUser.subscription === "object"
      ? detailUser.subscription.name || detailUser.subscription.planType || detailUser.subscription._id
      : typeof detailUser?.subscription === "string"
        ? detailUser.subscription
        : "—";

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Users"
        description="Manage registered users"
        action={<PrimaryButton onClick={openCreate}>Add User</PrimaryButton>}
      />

      <ErrorBanner message={error} />

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, email, or phone..."
        total={total}
        loading={loading}
        activeFilterCount={activeFilterCount}
        onClear={clearFilters}
        filters={[
          {
            key: "type",
            label: "User Type",
            value: typeFilter,
            onChange: setTypeFilter,
            options: [
              { label: "All Types", value: "" },
              { label: "Workers", value: "true" },
              { label: "Regular Users", value: "false" },
            ],
          },
          {
            key: "verified",
            label: "Verified",
            value: verifiedFilter,
            onChange: setVerifiedFilter,
            options: [
              { label: "All", value: "" },
              { label: "Verified", value: "true" },
              { label: "Not Verified", value: "false" },
            ],
          },
          {
            key: "blocked",
            label: "Block Status",
            value: blockedFilter,
            onChange: setBlockedFilter,
            options: [
              { label: "All", value: "" },
              { label: "Active", value: "false" },
              { label: "Blocked", value: "true" },
            ],
          },
        ]}
      />

      <TableWrapper>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Type</th>
              <th>Verified</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-sm text-slate-400">
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <EmptyState />
            ) : (
              users.map((user, index) => (
                <tr
                  key={user._id}
                  className={`cursor-pointer transition hover:bg-slate-50 ${user.isBlocked ? "bg-red-50/40" : ""}`}
                  onClick={() => openDetail(user)}
                >
                  <td><TableSerialNo number={rowSerial(page, LIMIT, index)} /></td>
                  <td className="font-medium text-slate-800">
                    <button
                      type="button"
                      className="text-left"
                      onClick={(e) => {
                        e.stopPropagation();
                        openDetail(user);
                      }}
                    >
                      <IconCell icon={User} tone="blue">
                        <span className="text-blue-700 hover:underline">{user.name}</span>
                      </IconCell>
                    </button>
                  </td>
                  <td className="text-slate-600">
                    <IconCell icon={Mail} tone="violet">{user.email}</IconCell>
                  </td>
                  <td className="text-slate-600">
                    <IconCell icon={Phone} tone="cyan">{user.phone || "—"}</IconCell>
                  </td>
                  <td>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        user.hasWorkerProfile
                          ? "bg-violet-50 text-violet-700"
                          : user.isWorker
                            ? "bg-amber-50 text-amber-700"
                            : "bg-slate-100 text-slate-600"
                      }`}
                      title={
                        user.isWorker && !user.hasWorkerProfile
                          ? "User.isWorker is true but no WorkerProfile document exists"
                          : undefined
                      }
                    >
                      {user.hasWorkerProfile
                        ? "Worker"
                        : user.isWorker
                          ? "Worker (no profile)"
                          : "User"}
                    </span>
                  </td>
                  <td>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${user.isVerified ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                      {user.isVerified ? "Yes" : "No"}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        user.isBlocked
                          ? "bg-red-50 text-red-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {user.isBlocked ? "Blocked" : "Active"}
                    </span>
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <ActionButtons
                      onEdit={() => openEdit(user)}
                      onDelete={() => handleDelete(user._id)}
                      onBlock={() => handleToggleBlock(user)}
                      isBlocked={!!user.isBlocked}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <TablePagination page={page} total={total} limit={LIMIT} onPageChange={setPage} />
      </TableWrapper>

      <Modal open={modalOpen} title={editing ? "Edit User" : "Add User"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input className="input-field" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className="input-field" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input className="input-field" placeholder={editing ? "New password (optional)" : "Password"} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!editing} />
          <input className="input-field" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <textarea className="input-field" placeholder="Bio" rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={form.isWorker} onChange={(e) => setForm({ ...form, isWorker: e.target.checked })} />
            Worker flag
          </label>
          <p className="text-xs text-slate-400">
            This only updates User.isWorker. A real worker listing needs a WorkerProfile (create under Workers, or via the app).
          </p>
          <label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={form.isVerified} onChange={(e) => setForm({ ...form, isVerified: e.target.checked })} /> Verified</label>
          <button type="submit" className="btn-primary w-full rounded-xl py-2.5">Save</button>
        </form>
      </Modal>

      <Modal
        open={detailOpen}
        title={detailUser?.name || "User Details"}
        onClose={() => setDetailOpen(false)}
        wide
      >
        {detailLoading ? (
          <p className="py-8 text-center text-sm text-slate-400">Loading details...</p>
        ) : !detailUser ? (
          <p className="py-8 text-center text-sm text-slate-400">User not found.</p>
        ) : (
          <div className="space-y-5">
            <div className="flex items-start gap-4">
              {detailUser.profilePicture ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={detailUser.profilePicture}
                  alt={detailUser.name}
                  className="h-16 w-16 rounded-2xl object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <User className="h-7 w-7" />
                </div>
              )}
              <div>
                <p className="text-lg font-bold text-slate-900">{detailUser.name}</p>
                <p className="text-sm text-slate-500">{detailUser.email}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      detailWorker?._id
                        ? "bg-violet-50 text-violet-700"
                        : detailUser.isWorker
                          ? "bg-amber-50 text-amber-700"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {detailWorker?._id
                      ? "Worker"
                      : detailUser.isWorker
                        ? "Worker (no profile)"
                        : "User"}
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${detailUser.isVerified ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                    {detailUser.isVerified ? "Verified" : "Not Verified"}
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${detailUser.isBlocked ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>
                    {detailUser.isBlocked ? "Blocked" : "Active"}
                  </span>
                </div>
              </div>
            </div>

            <dl className="divide-y divide-slate-100 rounded-xl border border-slate-100 px-4">
              <DetailRow label="User ID" value={<span className="font-mono text-xs">{detailUser._id}</span>} />
              <DetailRow label="Phone" value={detailUser.phone || "—"} />
              <DetailRow label="Bio" value={detailUser.bio || "—"} />
              <DetailRow label="Language" value={detailUser.language || "—"} />
              <DetailRow label="Location" value={locationLabel || "—"} />
              <DetailRow label="Subscription" value={subscriptionLabel} />
              <DetailRow
                label="Created"
                value={detailUser.createdAt ? new Date(detailUser.createdAt).toLocaleString() : "—"}
              />
              <DetailRow
                label="Updated"
                value={detailUser.updatedAt ? new Date(detailUser.updatedAt).toLocaleString() : "—"}
              />
              {detailUser.isBlocked ? (
                <>
                  <DetailRow label="Block Reason" value={detailUser.accountBlockReason || "—"} />
                  <DetailRow
                    label="Blocked At"
                    value={
                      detailUser.accountBlockedAt
                        ? new Date(detailUser.accountBlockedAt).toLocaleString()
                        : "—"
                    }
                  />
                </>
              ) : null}
            </dl>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <h3 className="mb-2 text-sm font-bold text-slate-800">Worker Profile</h3>
              {detailWorker?._id ? (
                <div className="space-y-2 text-sm text-slate-700">
                  <p>
                    <span className="font-semibold text-slate-500">Profile ID: </span>
                    <Link
                      href={`/workers/${detailWorker._id}`}
                      className="font-mono text-xs font-semibold text-blue-600 hover:underline"
                      onClick={() => setDetailOpen(false)}
                    >
                      {detailWorker._id}
                    </Link>
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500">Title: </span>
                    {detailWorker.title || "—"}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500">Rate: </span>
                    {detailWorker.hourlyRate != null ? `₹${detailWorker.hourlyRate}/hr` : "—"}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500">Experience: </span>
                    {detailWorker.experience != null ? `${detailWorker.experience} yrs` : "—"}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500">Skills: </span>
                    {detailWorker.skills?.map((s) => s.name).join(", ") || "—"}
                  </p>
                  <Link
                    href={`/workers/${detailWorker._id}`}
                    className="inline-flex rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                    onClick={() => setDetailOpen(false)}
                  >
                    Open Worker Profile
                  </Link>
                </div>
              ) : (
                <div className="space-y-3 text-sm">
                  <p className="text-slate-600">
                    {detailUser.isWorker
                      ? "This account is marked as Worker (User.isWorker = true), but there is no WorkerProfile document in the database. That usually means the profile was never completed, was deleted, or the flag was set manually in admin."
                      : "No worker profile linked to this user."}
                  </p>
                  {detailUser.isWorker ? (
                    <button
                      type="button"
                      className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                      onClick={async () => {
                        try {
                          await api(
                            `/admin/users/${detailUser._id}`,
                            {
                              method: "PUT",
                              body: JSON.stringify({ isWorker: false }),
                            },
                            getToken()
                          );
                          setDetailUser((prev) =>
                            prev ? { ...prev, isWorker: false, hasWorkerProfile: false } : prev
                          );
                          load();
                        } catch (err) {
                          setError(err instanceof Error ? err.message : "Failed to clear worker flag");
                        }
                      }}
                    >
                      Clear Worker Flag
                    </button>
                  ) : null}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-3 py-2.5 text-sm">
      <dt className="font-semibold text-slate-500">{label}</dt>
      <dd className="min-w-0 break-words text-slate-800">{value}</dd>
    </div>
  );
}
