"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { FileText, FolderTree } from "lucide-react";
import { api } from "@/lib/api";
import { buildQuery } from "@/lib/buildQuery";
import { getToken } from "@/lib/auth";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import FilterBar from "@/components/FilterBar";
import EmptyState from "@/components/EmptyState";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ActionButtons, ErrorBanner, IconCell, PrimaryButton, TableSerialNo, TableWrapper } from "@/components/ui";
import { CATEGORY_ICON_OPTIONS, DEFAULT_CATEGORY_ICON } from "@/lib/categoryIcons";

type Category = {
  _id: string;
  name: string;
  icon: string;
  description?: string;
};

type CategoryForm = {
  name: string;
  icon: string;
  description: string;
};

const emptyForm: CategoryForm = { name: "", icon: DEFAULT_CATEGORY_ICON, description: "" };

export default function CategoriesPage() {
  const [filtered, setFiltered] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [error, setError] = useState("");

  const debouncedSearch = useDebouncedValue(search);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = buildQuery({ search: debouncedSearch });
      const data = await api<{ categories: Category[]; total: number }>(
        `/admin/categories${qs}`,
        {},
        getToken()
      );
      setFiltered(data.categories);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch]);

  useEffect(() => {
    load();
  }, [load]);

  const clearFilters = () => setSearch("");

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setForm({
      name: category.name,
      icon: category.icon,
      description: category.description || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api(`/admin/categories/${editing._id}`, { method: "PUT", body: JSON.stringify(form) }, getToken());
      } else {
        await api("/admin/categories", { method: "POST", body: JSON.stringify(form) }, getToken());
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    try {
      await api(`/admin/categories/${id}`, { method: "DELETE" }, getToken());
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Categories"
        description="Manage service categories"
        action={<PrimaryButton onClick={openCreate}>Add Category</PrimaryButton>}
      />

      <ErrorBanner message={error} />

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, icon, or description..."
        total={filtered.length}
        loading={loading}
        onClear={clearFilters}
      />

      <TableWrapper>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Icon</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="py-12 text-center text-sm text-slate-400">Loading categories...</td></tr>
            ) : filtered.length === 0 ? (
              <EmptyState />
            ) : (
              filtered.map((category, index) => (
                <tr key={category._id}>
                  <td><TableSerialNo number={index + 1} /></td>
                  <td className="font-medium text-slate-800">
                    <IconCell icon={FolderTree} tone="blue">{category.name}</IconCell>
                  </td>
                  <td>
                    <span
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600"
                      title={category.icon}
                    >
                      <CategoryIcon name={category.icon} size={20} />
                    </span>
                  </td>
                  <td className="text-slate-600">
                    <IconCell icon={FileText} tone="slate">{category.description || "—"}</IconCell>
                  </td>
                  <td>
                    <ActionButtons onEdit={() => openEdit(category)} onDelete={() => handleDelete(category._id)} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </TableWrapper>

      <Modal open={modalOpen} title={editing ? "Edit Category" : "Add Category"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input className="input-field" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Icon
            </label>
            <div className="grid max-h-52 grid-cols-5 gap-2 overflow-y-auto pr-1 sm:grid-cols-6">
              {CATEGORY_ICON_OPTIONS.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  title={icon}
                  aria-label={icon}
                  className={`flex h-11 w-full items-center justify-center rounded-xl border transition ${
                    form.icon === icon
                      ? "border-blue-500 bg-blue-50 text-blue-600 ring-2 ring-blue-100"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                  onClick={() => setForm({ ...form, icon })}
                >
                  <CategoryIcon name={icon} size={22} />
                </button>
              ))}
            </div>
          </div>
          <textarea className="input-field" placeholder="Description" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button type="submit" className="btn-primary w-full rounded-xl py-2.5">Save</button>
        </form>
      </Modal>
    </div>
  );
}
