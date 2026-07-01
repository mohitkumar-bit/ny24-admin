"use client";

import { useEffect, useState } from "react";
import { Calendar, Mail, ShieldCheck, User, XCircle } from "lucide-react";
import { api } from "@/lib/api";
import { getToken } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import DocumentPreviewButton from "@/components/DocumentPreviewButton";
import EmptyState from "@/components/EmptyState";
import { ErrorBanner, IconCell, TableSerialNo, TableWrapper, VerificationActions } from "@/components/ui";

type PendingVerification = {
  id: string;
  name: string;
  email: string;
  submittedAt?: string;
  canApprove: boolean;
  selfieUrl?: string;
  aadhaarUrl?: string;
  panUrl?: string;
};

export default function VerificationsPage() {
  const [pending, setPending] = useState<PendingVerification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rejectModalUser, setRejectModalUser] = useState<PendingVerification | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [actingOn, setActingOn] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api<{ pending: PendingVerification[] }>(
        "/admin/verifications/pending",
        {},
        getToken()
      );
      setPending(data.pending);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load verifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const approve = async (userId: string) => {
    setActingOn(userId);
    try {
      await api(`/admin/verifications/${userId}/approve`, { method: "POST" }, getToken());
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Approve failed");
    } finally {
      setActingOn(null);
    }
  };

  const reject = async (userId: string, reason: string) => {
    setActingOn(userId);
    try {
      await api(
        `/admin/verifications/${userId}/reject`,
        {
          method: "POST",
          body: JSON.stringify({ reason: reason.trim() || "Rejected by admin" }),
        },
        getToken()
      );
      setRejectModalUser(null);
      setRejectReason("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reject failed");
    } finally {
      setActingOn(null);
    }
  };

  const openRejectModal = (item: PendingVerification) => {
    setRejectModalUser(item);
    setRejectReason("");
  };

  const closeRejectModal = () => {
    if (actingOn) return;
    setRejectModalUser(null);
    setRejectReason("");
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Verifications" description="Review and approve user identity verification requests" />

      <ErrorBanner message={error} />

      <TableWrapper>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>User</th>
              <th>Email</th>
              <th>Submitted</th>
              <th className="!w-auto !min-w-[220px]">Documents</th>
              <th>Status</th>
              <th className="!w-auto !text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-sm text-slate-400">
                  Loading verifications...
                </td>
              </tr>
            ) : pending.length === 0 ? (
              <EmptyState title="No pending verifications" description="All verification requests have been reviewed." />
            ) : (
              pending.map((item, index) => (
                <tr key={item.id}>
                  <td>
                    <TableSerialNo number={index + 1} />
                  </td>
                  <td>
                    <IconCell icon={User} tone="blue">
                      {item.name}
                    </IconCell>
                  </td>
                  <td>
                    <IconCell icon={Mail} tone="violet">
                      {item.email}
                    </IconCell>
                  </td>
                  <td>
                    <IconCell icon={Calendar} tone="slate">
                      {item.submittedAt ? new Date(item.submittedAt).toLocaleString() : "—"}
                    </IconCell>
                  </td>
                  <td className="!min-w-[220px] overflow-visible">
                    <div className="flex flex-nowrap items-center gap-1.5">
                      {item.selfieUrl && <DocumentPreviewButton label="Selfie" url={item.selfieUrl} />}
                      {item.aadhaarUrl && <DocumentPreviewButton label="Aadhaar" url={item.aadhaarUrl} />}
                      {item.panUrl && <DocumentPreviewButton label="PAN" url={item.panUrl} />}
                      {!item.selfieUrl && !item.aadhaarUrl && !item.panUrl && (
                        <span className="text-sm text-slate-400">—</span>
                      )}
                    </div>
                  </td>
                  <td>
                    {item.canApprove ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                        <ShieldCheck className="h-3 w-3" />
                        Ready
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
                        Wait 24h
                      </span>
                    )}
                  </td>
                  <td className="!text-left">
                    <VerificationActions
                      onApprove={() => approve(item.id)}
                      onReject={() => openRejectModal(item)}
                      approveDisabled={!item.canApprove}
                      disabled={actingOn === item.id}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </TableWrapper>

      <Modal
        open={!!rejectModalUser}
        title="Reject verification"
        onClose={closeRejectModal}
      >
        {rejectModalUser && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Reject verification for{" "}
              <span className="font-semibold text-slate-900">{rejectModalUser.name}</span>?
            </p>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Rejection reason
              </label>
              <input
                className="input-field w-full text-sm"
                placeholder="Optional — explain why verification was rejected"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={closeRejectModal}
                disabled={actingOn === rejectModalUser.id}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => reject(rejectModalUser.id, rejectReason)}
                disabled={actingOn === rejectModalUser.id}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-gradient-to-b from-red-500 to-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:from-red-600 hover:to-red-700 disabled:opacity-40"
              >
                <XCircle className="h-4 w-4" />
                {actingOn === rejectModalUser.id ? "Rejecting..." : "Confirm reject"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
