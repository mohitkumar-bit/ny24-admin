"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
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
  bio?: string;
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
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const debouncedSearch = useDebouncedValue(search);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = buildQuery({
        search: debouncedSearch,
        isWorker: typeFilter,
        isVerified: verifiedFilter,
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
  }, [debouncedSearch, typeFilter, verifiedFilter, page]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, typeFilter, verifiedFilter]);

  const clearFilters = () => {
    setTypeFilter("");
    setVerifiedFilter("");
    setPage(1);
  };

  const activeFilterCount = [typeFilter, verifiedFilter].filter(Boolean).length;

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
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-sm text-slate-400">
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <EmptyState />
            ) : (
              users.map((user, index) => (
                <tr key={user._id}>
                  <td><TableSerialNo number={rowSerial(page, LIMIT, index)} /></td>
                  <td className="font-medium text-slate-800">
                    <IconCell icon={User} tone="blue">{user.name}</IconCell>
                  </td>
                  <td className="text-slate-600">
                    <IconCell icon={Mail} tone="violet">{user.email}</IconCell>
                  </td>
                  <td className="text-slate-600">
                    <IconCell icon={Phone} tone="cyan">{user.phone || "—"}</IconCell>
                  </td>
                  <td>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${user.isWorker ? "bg-violet-50 text-violet-700" : "bg-slate-100 text-slate-600"}`}>
                      {user.isWorker ? "Worker" : "User"}
                    </span>
                  </td>
                  <td>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${user.isVerified ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                      {user.isVerified ? "Yes" : "No"}
                    </span>
                  </td>
                  <td>
                    <ActionButtons onEdit={() => openEdit(user)} onDelete={() => handleDelete(user._id)} />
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
          <label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={form.isWorker} onChange={(e) => setForm({ ...form, isWorker: e.target.checked })} /> Worker</label>
          <label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={form.isVerified} onChange={(e) => setForm({ ...form, isVerified: e.target.checked })} /> Verified</label>
          <button type="submit" className="btn-primary w-full rounded-xl py-2.5">Save</button>
        </form>
      </Modal>
    </div>
  );
}
