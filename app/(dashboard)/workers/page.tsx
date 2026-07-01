"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Clock, IndianRupee, Tags, User, UserCog } from "lucide-react";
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
type Category = { _id: string; name: string };
type Worker = {
  _id: string;
  title: string;
  description?: string;
  hourlyRate: number;
  experience: number;
  availability: boolean;
  user?: { _id: string; name: string; email: string };
  skills?: Category[];
};

const emptyForm = {
  user: "",
  title: "",
  description: "",
  hourlyRate: 0,
  experience: 0,
  availability: true,
  skillIds: [] as string[],
};

const LIMIT = 15;

export default function WorkersPage() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Worker | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const debouncedSearch = useDebouncedValue(search);

  const loadMeta = useCallback(async () => {
    try {
      const [usersRes, catsRes] = await Promise.all([
        api<{ users: UserOption[] }>("/admin/users?isWorker=true&limit=100", {}, getToken()),
        api<{ categories: Category[] }>("/admin/categories", {}, getToken()),
      ]);
      setUsers(usersRes.users);
      setCategories(catsRes.categories);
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
        availability: availabilityFilter,
        page,
        limit: LIMIT,
      });
      const data = await api<{ workers: Worker[]; total: number }>(`/admin/workers${qs}`, {}, getToken());
      setWorkers(data.workers);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load workers");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, availabilityFilter, page]);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, availabilityFilter]);

  const clearFilters = () => {
    setAvailabilityFilter("");
    setPage(1);
  };

  const activeFilterCount = availabilityFilter ? 1 : 0;

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (worker: Worker) => {
    setEditing(worker);
    setForm({
      user: worker.user?._id || "",
      title: worker.title,
      description: worker.description || "",
      hourlyRate: worker.hourlyRate,
      experience: worker.experience,
      availability: worker.availability,
      skillIds: worker.skills?.map((s) => s._id) || [],
    });
    setModalOpen(true);
  };

  const toggleSkill = (id: string) => {
    setForm((prev) => ({
      ...prev,
      skillIds: prev.skillIds.includes(id) ? prev.skillIds.filter((s) => s !== id) : [...prev.skillIds, id],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.skillIds.length) {
      setError("Select at least one skill");
      return;
    }
    const body = {
      user: form.user,
      title: form.title,
      description: form.description,
      hourlyRate: Number(form.hourlyRate),
      experience: Number(form.experience),
      availability: form.availability,
      skills: form.skillIds,
    };

    try {
      if (editing) {
        await api(`/admin/workers/${editing._id}`, { method: "PUT", body: JSON.stringify(body) }, getToken());
      } else {
        await api("/admin/workers", { method: "POST", body: JSON.stringify(body) }, getToken());
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this worker profile?")) return;
    try {
      await api(`/admin/workers/${id}`, { method: "DELETE" }, getToken());
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Workers"
        description="Manage worker profiles"
        action={<PrimaryButton onClick={openCreate}>Add Worker</PrimaryButton>}
      />

      <ErrorBanner message={error} />

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by title or description..."
        total={total}
        loading={loading}
        activeFilterCount={activeFilterCount}
        onClear={clearFilters}
        filters={[
          {
            key: "availability",
            label: "Availability",
            value: availabilityFilter,
            onChange: setAvailabilityFilter,
            options: [
              { label: "All", value: "" },
              { label: "Available", value: "true" },
              { label: "Unavailable", value: "false" },
            ],
          },
        ]}
      />

      <TableWrapper>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Title</th>
              <th>User</th>
              <th>Skills</th>
              <th>Rate</th>
              <th>Experience</th>
              <th>Available</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="py-12 text-center text-sm text-slate-400">Loading workers...</td></tr>
            ) : workers.length === 0 ? (
              <EmptyState />
            ) : (
              workers.map((worker, index) => (
                <tr key={worker._id}>
                  <td><TableSerialNo number={rowSerial(page, LIMIT, index)} /></td>
                  <td className="font-medium text-slate-800">
                    <IconCell icon={UserCog} tone="blue">{worker.title}</IconCell>
                  </td>
                  <td className="text-slate-600">
                    <IconCell icon={User} tone="violet">{worker.user?.name || "—"}</IconCell>
                  </td>
                  <td className="max-w-[180px]">
                    <IconCell icon={Tags} tone="cyan">{worker.skills?.map((s) => s.name).join(", ") || "—"}</IconCell>
                  </td>
                  <td className="text-slate-600">
                    <IconCell icon={IndianRupee} tone="emerald">₹{worker.hourlyRate}/hr</IconCell>
                  </td>
                  <td className="text-slate-600">
                    <IconCell icon={Clock} tone="amber">{worker.experience} yrs</IconCell>
                  </td>
                  <td>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${worker.availability ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                      {worker.availability ? "Yes" : "No"}
                    </span>
                  </td>
                  <td>
                    <ActionButtons onEdit={() => openEdit(worker)} onDelete={() => handleDelete(worker._id)} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <TablePagination page={page} total={total} limit={LIMIT} onPageChange={setPage} />
      </TableWrapper>

      <Modal open={modalOpen} title={editing ? "Edit Worker" : "Add Worker"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">User</label>
            <select className="input-field" value={form.user} onChange={(e) => setForm({ ...form, user: e.target.value })} required>
              <option value="">Select worker user</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
              ))}
            </select>
          </div>
          <input className="input-field" placeholder="Title (e.g. Expert Electrician)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <textarea className="input-field" placeholder="Description" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <input className="input-field" placeholder="Hourly rate (₹)" type="number" min={0} value={form.hourlyRate} onChange={(e) => setForm({ ...form, hourlyRate: Number(e.target.value) })} required />
          <input className="input-field" placeholder="Experience (years)" type="number" min={0} value={form.experience} onChange={(e) => setForm({ ...form, experience: Number(e.target.value) })} />
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-500">Skills</label>
            <div className="flex max-h-32 flex-wrap gap-2 overflow-y-auto rounded-xl border border-slate-200 p-3">
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => toggleSkill(cat._id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${form.skillIds.includes(cat._id) ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.checked })} /> Available for work
          </label>
          <button type="submit" className="btn-primary w-full rounded-xl py-2.5">Save</button>
        </form>
      </Modal>
    </div>
  );
}
