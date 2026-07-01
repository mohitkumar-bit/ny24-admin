"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Bell, FileText, Send, Tag } from "lucide-react";
import { api } from "@/lib/api";
import { buildQuery } from "@/lib/buildQuery";
import { getToken } from "@/lib/auth";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import FilterBar from "@/components/FilterBar";
import EmptyState from "@/components/EmptyState";
import { ActionButtons, ErrorBanner, IconCell, PrimaryButton, TableSerialNo, TableWrapper } from "@/components/ui";

type NotificationTemplate = {
  _id: string;
  name: string;
  title: string;
  body: string;
  type: "general" | "promo" | "alert" | "update";
};

type UserOption = { _id: string; name: string; email: string };

const emptyTemplateForm = {
  name: "",
  title: "",
  body: "",
  type: "general" as NotificationTemplate["type"],
};

const emptySendForm = {
  templateId: "",
  title: "",
  body: "",
  type: "general" as NotificationTemplate["type"],
  audience: "all" as "all" | "workers" | "user",
  userId: "",
};

export default function NotificationsPage() {
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [sendModalOpen, setSendModalOpen] = useState(false);
  const [editing, setEditing] = useState<NotificationTemplate | null>(null);
  const [templateForm, setTemplateForm] = useState(emptyTemplateForm);
  const [sendForm, setSendForm] = useState(emptySendForm);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const debouncedSearch = useDebouncedValue(search);

  const loadTemplates = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = buildQuery({ search: debouncedSearch });
      const data = await api<{ templates: NotificationTemplate[] }>(
        `/admin/notification-templates${qs}`,
        {},
        getToken()
      );
      setTemplates(data.templates);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load templates");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch]);

  const loadUsers = useCallback(async () => {
    try {
      const data = await api<{ users: UserOption[] }>("/admin/users?limit=100", {}, getToken());
      setUsers(data.users);
    } catch {
      /* non-blocking */
    }
  }, []);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const clearFilters = () => setSearch("");

  const openCreateTemplate = () => {
    setEditing(null);
    setTemplateForm(emptyTemplateForm);
    setTemplateModalOpen(true);
  };

  const openEditTemplate = (template: NotificationTemplate) => {
    setEditing(template);
    setTemplateForm({
      name: template.name,
      title: template.title,
      body: template.body,
      type: template.type,
    });
    setTemplateModalOpen(true);
  };

  const handleTemplateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api(
          `/admin/notification-templates/${editing._id}`,
          { method: "PUT", body: JSON.stringify(templateForm) },
          getToken()
        );
      } else {
        await api(
          "/admin/notification-templates",
          { method: "POST", body: JSON.stringify(templateForm) },
          getToken()
        );
      }
      setTemplateModalOpen(false);
      loadTemplates();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!confirm("Delete this template?")) return;
    try {
      await api(`/admin/notification-templates/${id}`, { method: "DELETE" }, getToken());
      loadTemplates();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const openSendModal = () => {
    setSendForm(emptySendForm);
    setSuccess("");
    setSendModalOpen(true);
  };

  const applyTemplate = (templateId: string) => {
    const template = templates.find((t) => t._id === templateId);
    if (!template) {
      setSendForm((prev) => ({ ...prev, templateId }));
      return;
    }
    setSendForm({
      ...sendForm,
      templateId,
      title: template.title,
      body: template.body,
      type: template.type,
    });
  };

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError("");
    setSuccess("");
    try {
      const payload = {
        templateId: sendForm.templateId || undefined,
        title: sendForm.title,
        body: sendForm.body,
        type: sendForm.type,
        audience: sendForm.audience,
        userId: sendForm.audience === "user" ? sendForm.userId : undefined,
      };
      const result = await api<{ recipientCount: number; pushSent: number }>(
        "/admin/notifications/send",
        { method: "POST", body: JSON.stringify(payload) },
        getToken()
      );
      setSuccess(
        `Sent to ${result.recipientCount} user(s). Push delivered: ${result.pushSent}.`
      );
      setSendModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Send failed");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Notifications"
        description="Create templates and push notifications to users"
        action={
          <div className="flex gap-2">
            <PrimaryButton onClick={openSendModal}>
              <span className="inline-flex items-center gap-2">
                <Send className="h-4 w-4" />
                Send Notification
              </span>
            </PrimaryButton>
            <PrimaryButton onClick={openCreateTemplate}>Add Template</PrimaryButton>
          </div>
        }
      />

      <ErrorBanner message={error} />
      {success && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search templates by name, title, or body..."
        total={templates.length}
        loading={loading}
        onClear={clearFilters}
      />

      <TableWrapper>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Title</th>
              <th>Type</th>
              <th>Body</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-sm text-slate-400">
                  Loading templates...
                </td>
              </tr>
            ) : templates.length === 0 ? (
              <EmptyState title="No templates yet" description="Create a template to reuse notification content." />
            ) : (
              templates.map((template, index) => (
                <tr key={template._id}>
                  <td>
                    <TableSerialNo number={index + 1} />
                  </td>
                  <td>
                    <IconCell icon={Bell} tone="blue">
                      {template.name}
                    </IconCell>
                  </td>
                  <td>
                    <IconCell icon={Tag} tone="violet">
                      {template.title}
                    </IconCell>
                  </td>
                  <td className="capitalize text-slate-600">{template.type}</td>
                  <td className="max-w-xs truncate text-slate-600">
                    <IconCell icon={FileText} tone="slate">
                      {template.body}
                    </IconCell>
                  </td>
                  <td>
                    <ActionButtons
                      onEdit={() => openEditTemplate(template)}
                      onDelete={() => handleDeleteTemplate(template._id)}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </TableWrapper>

      <Modal
        open={templateModalOpen}
        title={editing ? "Edit Template" : "Add Template"}
        onClose={() => setTemplateModalOpen(false)}
      >
        <form onSubmit={handleTemplateSubmit} className="space-y-3">
          <input
            className="input-field"
            placeholder="Template name"
            value={templateForm.name}
            onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
            required
          />
          <input
            className="input-field"
            placeholder="Notification title"
            value={templateForm.title}
            onChange={(e) => setTemplateForm({ ...templateForm, title: e.target.value })}
            required
          />
          <textarea
            className="input-field"
            placeholder="Notification body"
            rows={4}
            value={templateForm.body}
            onChange={(e) => setTemplateForm({ ...templateForm, body: e.target.value })}
            required
          />
          <select
            className="input-field"
            value={templateForm.type}
            onChange={(e) =>
              setTemplateForm({
                ...templateForm,
                type: e.target.value as NotificationTemplate["type"],
              })
            }
          >
            <option value="general">General</option>
            <option value="promo">Promo</option>
            <option value="alert">Alert</option>
            <option value="update">Update</option>
          </select>
          <button type="submit" className="btn-primary w-full rounded-xl py-2.5">
            Save Template
          </button>
        </form>
      </Modal>

      <Modal open={sendModalOpen} title="Send Notification" onClose={() => setSendModalOpen(false)}>
        <form onSubmit={handleSend} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Use template (optional)
            </label>
            <select
              className="input-field"
              value={sendForm.templateId}
              onChange={(e) => applyTemplate(e.target.value)}
            >
              <option value="">Custom message</option>
              {templates.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <input
            className="input-field"
            placeholder="Title"
            value={sendForm.title}
            onChange={(e) => setSendForm({ ...sendForm, title: e.target.value })}
            required
          />
          <textarea
            className="input-field"
            placeholder="Message body"
            rows={4}
            value={sendForm.body}
            onChange={(e) => setSendForm({ ...sendForm, body: e.target.value })}
            required
          />
          <select
            className="input-field"
            value={sendForm.type}
            onChange={(e) =>
              setSendForm({ ...sendForm, type: e.target.value as NotificationTemplate["type"] })
            }
          >
            <option value="general">General</option>
            <option value="promo">Promo</option>
            <option value="alert">Alert</option>
            <option value="update">Update</option>
          </select>
          <select
            className="input-field"
            value={sendForm.audience}
            onChange={(e) =>
              setSendForm({
                ...sendForm,
                audience: e.target.value as "all" | "workers" | "user",
              })
            }
          >
            <option value="all">All users</option>
            <option value="workers">Workers only</option>
            <option value="user">Specific user</option>
          </select>
          {sendForm.audience === "user" && (
            <select
              className="input-field"
              value={sendForm.userId}
              onChange={(e) => setSendForm({ ...sendForm, userId: e.target.value })}
              required
            >
              <option value="">Select user</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
          )}
          <button
            type="submit"
            disabled={sending}
            className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {sending ? "Sending..." : "Send Push Notification"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
