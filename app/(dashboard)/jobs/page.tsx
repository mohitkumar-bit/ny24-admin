"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Briefcase, Calendar, FolderTree, IndianRupee, User } from "lucide-react";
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
type Category = { _id: string; name: string; icon: string };
type Job = {
  _id: string;
  title: string;
  description: string;
  price: number;
  status: string;
  createdAt?: string;
  author?: { _id: string; name: string; email: string };
  categories?: Category[];
};

const emptyForm = {
  author: "",
  title: "",
  description: "",
  price: 0,
  status: "open",
  categoryIds: [] as string[],
};

const LIMIT = 15;

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Job | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const debouncedSearch = useDebouncedValue(search);

  const loadMeta = useCallback(async () => {
    try {
      const [usersRes, catsRes] = await Promise.all([
        api<{ users: UserOption[] }>("/admin/users?limit=100", {}, getToken()),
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
        status: statusFilter,
        minPrice,
        maxPrice,
        page,
        limit: LIMIT,
      });
      const data = await api<{ jobs: Job[]; total: number }>(`/admin/jobs${qs}`, {}, getToken());
      setJobs(data.jobs);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, minPrice, maxPrice, page]);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter, minPrice, maxPrice]);

  const clearFilters = () => {
    setStatusFilter("");
    setMinPrice("");
    setMaxPrice("");
    setPage(1);
  };

  const activeFilterCount = [statusFilter, minPrice, maxPrice].filter(Boolean).length;

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (job: Job) => {
    setEditing(job);
    setForm({
      author: job.author?._id || "",
      title: job.title,
      description: job.description,
      price: job.price,
      status: job.status,
      categoryIds: job.categories?.map((c) => c._id) || [],
    });
    setModalOpen(true);
  };

  const toggleCategory = (id: string) => {
    setForm((prev) => ({
      ...prev,
      categoryIds: prev.categoryIds.includes(id)
        ? prev.categoryIds.filter((c) => c !== id)
        : [...prev.categoryIds, id],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.categoryIds.length) {
      setError("Select at least one category");
      return;
    }
    const body = {
      author: form.author,
      title: form.title,
      description: form.description,
      price: Number(form.price),
      status: form.status,
      categories: form.categoryIds,
    };

    try {
      if (editing) {
        await api(`/admin/jobs/${editing._id}`, { method: "PUT", body: JSON.stringify(body) }, getToken());
      } else {
        await api("/admin/jobs", { method: "POST", body: JSON.stringify(body) }, getToken());
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this job?")) return;
    try {
      await api(`/admin/jobs/${id}`, { method: "DELETE" }, getToken());
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };


  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Jobs"
        description="Manage job listings"
        action={<PrimaryButton onClick={openCreate}>Add Job</PrimaryButton>}
      />

      <ErrorBanner message={error} />

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search title, description, or author..."
        total={total}
        loading={loading}
        activeFilterCount={activeFilterCount}
        onClear={clearFilters}
        filters={[
          {
            key: "status",
            label: "Status",
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { label: "All Status", value: "" },
              { label: "Open", value: "open" },
              { label: "In Progress", value: "in-progress" },
              { label: "Closed", value: "closed" },
            ],
          },
          {
            key: "minPrice",
            label: "Min Price",
            type: "number",
            value: minPrice,
            onChange: setMinPrice,
            placeholder: "₹0",
          },
          {
            key: "maxPrice",
            label: "Max Price",
            type: "number",
            value: maxPrice,
            onChange: setMaxPrice,
            placeholder: "Any",
          },
        ]}
      />

      <TableWrapper>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Title</th>
              <th>Author</th>
              <th>Categories</th>
              <th>Price</th>
              <th>Status</th>
              <th>Posted</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-sm text-slate-400">Loading jobs...</td>
              </tr>
            ) : jobs.length === 0 ? (
              <EmptyState />
            ) : (
              jobs.map((job, index) => (
                <tr key={job._id}>
                  <td><TableSerialNo number={rowSerial(page, LIMIT, index)} /></td>
                  <td className="font-medium text-slate-800">
                    <IconCell icon={Briefcase} tone="blue">{job.title}</IconCell>
                  </td>
                  <td className="text-slate-600">
                    <IconCell icon={User} tone="violet">{job.author?.name || "—"}</IconCell>
                  </td>
                  <td className="max-w-[180px]">
                    <IconCell icon={FolderTree} tone="cyan">{job.categories?.map((c) => c.name).join(", ") || "—"}</IconCell>
                  </td>
                  <td className="text-slate-600">
                    <IconCell icon={IndianRupee} tone="emerald">₹{job.price.toLocaleString()}</IconCell>
                  </td>
                  <td>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${job.status === "open" ? "bg-emerald-50 text-emerald-700" : job.status === "in-progress" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-600"}`}>
                      {job.status}
                    </span>
                  </td>
                  <td className="text-slate-500 text-xs">
                    <IconCell icon={Calendar} tone="slate">
                      {job.createdAt ? new Date(job.createdAt).toLocaleDateString() : "—"}
                    </IconCell>
                  </td>
                  <td>
                    <ActionButtons onEdit={() => openEdit(job)} onDelete={() => handleDelete(job._id)} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <TablePagination page={page} total={total} limit={LIMIT} onPageChange={setPage} />
      </TableWrapper>

      <Modal open={modalOpen} title={editing ? "Edit Job" : "Add Job"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Author</label>
            <select className="input-field" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} required>
              <option value="">Select user</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
              ))}
            </select>
          </div>
          <input className="input-field" placeholder="Job title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <textarea className="input-field" placeholder="Description" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          <input className="input-field" placeholder="Price (₹)" type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
          <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
            <option value="in-progress">In Progress</option>
          </select>
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-500">Categories</label>
            <div className="flex max-h-32 flex-wrap gap-2 overflow-y-auto rounded-xl border border-slate-200 p-3">
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => toggleCategory(cat._id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${form.categoryIds.includes(cat._id) ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" className="btn-primary w-full rounded-xl py-2.5">Save</button>
        </form>
      </Modal>
    </div>
  );
}
