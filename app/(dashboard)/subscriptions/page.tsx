"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Calendar, CreditCard, User, Zap } from "lucide-react";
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

type UserOption = { _id: string; name: string; email: string };
type Subscription = {
  _id: string;
  plan: string;
  status: string;
  billingCycle: string;
  startDate: string;
  endDate: string;
  user?: { _id: string; name: string; email: string };
};

const emptyForm = {
  user: "",
  plan: "pro",
  status: "active",
  billingCycle: "monthly",
  endDate: "",
  paymentProvider: "dummy",
};

const LIMIT = 15;

export default function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [planFilter, setPlanFilter] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Subscription | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const debouncedSearch = useDebouncedValue(search);

  const loadMeta = useCallback(async () => {
    try {
      const data = await api<{ users: UserOption[] }>("/admin/users?limit=100", {}, getToken());
      setUsers(data.users);
    } catch {
      /* non-blocking */
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = buildQuery({
        search: debouncedSearch,
        status: statusFilter,
        plan: planFilter,
        page,
        limit: LIMIT,
      });
      const data = await api<{ subscriptions: Subscription[]; total: number }>(
        `/admin/subscriptions${qs}`,
        {},
        getToken()
      );
      setSubscriptions(data.subscriptions);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load subscriptions");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, planFilter, page]);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter, planFilter]);

  const clearFilters = () => {
    setStatusFilter("");
    setPlanFilter("");
    setPage(1);
  };

  const activeFilterCount = [statusFilter, planFilter].filter(Boolean).length;

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (sub: Subscription) => {
    setEditing(sub);
    setForm({
      user: sub.user?._id || "",
      plan: sub.plan,
      status: sub.status,
      billingCycle: sub.billingCycle,
      endDate: sub.endDate ? sub.endDate.slice(0, 10) : "",
      paymentProvider: "dummy",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const body = { ...form, endDate: new Date(form.endDate).toISOString() };

    try {
      if (editing) {
        await api(`/admin/subscriptions/${editing._id}`, { method: "PUT", body: JSON.stringify(body) }, getToken());
      } else {
        await api("/admin/subscriptions", { method: "POST", body: JSON.stringify(body) }, getToken());
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this subscription?")) return;
    try {
      await api(`/admin/subscriptions/${id}`, { method: "DELETE" }, getToken());
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Subscriptions"
        description="Manage user subscription plans"
        action={<PrimaryButton onClick={openCreate}>Add Subscription</PrimaryButton>}
      />

      <ErrorBanner message={error} />

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by user name or email..."
        total={total}
        loading={loading}
        activeFilterCount={activeFilterCount}
        onClear={clearFilters}
        filters={[
          {
            key: "plan",
            label: "Plan",
            value: planFilter,
            onChange: setPlanFilter,
            options: [
              { label: "All Plans", value: "" },
              { label: "Free", value: "free" },
              { label: "Pro", value: "pro" },
              { label: "Business", value: "business" },
            ],
          },
          {
            key: "status",
            label: "Status",
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { label: "All Status", value: "" },
              { label: "Active", value: "active" },
              { label: "Expired", value: "expired" },
              { label: "Cancelled", value: "cancelled" },
            ],
          },
        ]}
      />

      <TableWrapper>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>User</th>
              <th>Plan</th>
              <th>Status</th>
              <th>Billing</th>
              <th>End Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="py-12 text-center text-sm text-slate-400">Loading subscriptions...</td></tr>
            ) : subscriptions.length === 0 ? (
              <EmptyState />
            ) : (
              subscriptions.map((sub, index) => (
                <tr key={sub._id}>
                  <td><TableSerialNo number={rowSerial(page, LIMIT, index)} /></td>
                  <td>
                    <IconCell icon={User} tone="blue">
                      <span>
                        <span className="block font-medium text-slate-800">{sub.user?.name || "—"}</span>
                        <span className="block text-xs font-normal text-slate-500">{sub.user?.email}</span>
                      </span>
                    </IconCell>
                  </td>
                  <td>
                    <IconCell icon={Zap} tone="violet">
                      <span className="capitalize">{sub.plan}</span>
                    </IconCell>
                  </td>
                  <td><span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${sub.status === "active" ? "bg-emerald-50 text-emerald-700" : sub.status === "expired" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}>{sub.status}</span></td>
                  <td className="capitalize text-slate-600">
                    <IconCell icon={CreditCard} tone="cyan">{sub.billingCycle}</IconCell>
                  </td>
                  <td className="text-slate-600">
                    <IconCell icon={Calendar} tone="slate">{new Date(sub.endDate).toLocaleDateString()}</IconCell>
                  </td>
                  <td>
                    <ActionButtons onEdit={() => openEdit(sub)} onDelete={() => handleDelete(sub._id)} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <TablePagination page={page} total={total} limit={LIMIT} onPageChange={setPage} />
      </TableWrapper>

      <Modal open={modalOpen} title={editing ? "Edit Subscription" : "Add Subscription"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">User</label>
            <select className="input-field" value={form.user} onChange={(e) => setForm({ ...form, user: e.target.value })} required>
              <option value="">Select user</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
              ))}
            </select>
          </div>
          <select className="input-field" value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })}>
            <option value="free">Free</option>
            <option value="pro">Pro</option>
            <option value="business">Business</option>
          </select>
          <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select className="input-field" value={form.billingCycle} onChange={(e) => setForm({ ...form, billingCycle: e.target.value })}>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">End Date</label>
            <input className="input-field" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
          </div>
          <button type="submit" className="btn-primary w-full rounded-xl py-2.5">Save</button>
        </form>
      </Modal>
    </div>
  );
}
