"use client";

import { useEffect, useState } from "react";
import { Calendar, CreditCard, Mail, ShieldCheck, User, XCircle } from "lucide-react";
import { api } from "@/lib/api";
import { getToken } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import DocumentPreviewButton from "@/components/DocumentPreviewButton";
import EmptyState from "@/components/EmptyState";
import { ErrorBanner, IconCell, TableSerialNo, TableWrapper, VerificationActions } from "@/components/ui";

type AadhaarAddress = {
  house?: string | null;
  street?: string | null;
  vtc?: string | null;
  dist?: string | null;
  state?: string | null;
  pincode?: string | null;
  country?: string | null;
  full?: string | null;
};

type PendingVerification = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  submittedAt?: string;
  canApprove: boolean;
  selfieUrl?: string | null;
  aadhaarUrl?: string | null;
  panUrl?: string | null;
  maskedAadhaar?: string | null;
  aadhaarNumber?: string | null;
  aadhaarName?: string | null;
  aadhaarDob?: string | null;
  aadhaarGender?: string | null;
  aadhaarCareOf?: string | null;
  aadhaarAddress?: string | null;
  aadhaarDetails?: {
    maskedNumber?: string | null;
    name?: string | null;
    dob?: string | null;
    gender?: string | null;
    careOf?: string | null;
    photoLink?: string | null;
    address?: AadhaarAddress | null;
  } | null;
  aadhaar?: {
    maskedNumber?: string | null;
    name?: string | null;
    dob?: string | null;
    gender?: string | null;
    careOf?: string | null;
    photoLink?: string | null;
    address?: AadhaarAddress | null;
  } | null;
};

function resolveAadhaarNumber(item: PendingVerification) {
  return (
    item.aadhaarNumber ||
    item.maskedAadhaar ||
    item.aadhaarDetails?.maskedNumber ||
    item.aadhaar?.maskedNumber ||
    null
  );
}

function isHttpUrl(value?: string | null) {
  return typeof value === "string" && /^https?:\/\//i.test(value);
}

/** Truncate long text; full value on hover via native title tooltip. */
function ClipText({
  value,
  className = "",
  mono = false,
}: {
  value?: string | null;
  className?: string;
  mono?: boolean;
}) {
  if (!value) return null;
  return (
    <span
      title={value}
      className={`cell-clip ${mono ? "font-mono" : ""} ${className}`.trim()}
    >
      {value}
    </span>
  );
}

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
    <div className="mx-auto w-full max-w-[1400px]">
      <PageHeader title="Verifications" description="Review and approve user identity verification requests" />

      <ErrorBanner message={error} />

      <TableWrapper>
        <table className="data-table verifications-table">
          <thead>
            <tr>
              <th>#</th>
              <th>User</th>
              <th>Email</th>
              <th>Submitted</th>
              <th>Aadhaar</th>
              <th>Status</th>
              <th className="!text-left">Actions</th>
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
              pending.map((item, index) => {
                const aadhaarNo = resolveAadhaarNumber(item);
                const aadhaarName =
                  item.aadhaarName || item.aadhaarDetails?.name || item.aadhaar?.name || null;
                const aadhaarDob =
                  item.aadhaarDob || item.aadhaarDetails?.dob || item.aadhaar?.dob || null;
                const aadhaarGender =
                  item.aadhaarGender || item.aadhaarDetails?.gender || item.aadhaar?.gender || null;
                const aadhaarCareOf =
                  item.aadhaarCareOf || item.aadhaarDetails?.careOf || item.aadhaar?.careOf || null;
                const aadhaarAddress =
                  item.aadhaarAddress ||
                  item.aadhaarDetails?.address?.full ||
                  item.aadhaar?.address?.full ||
                  null;
                const photoUrl = isHttpUrl(item.selfieUrl)
                  ? item.selfieUrl
                  : isHttpUrl(item.aadhaarDetails?.photoLink)
                    ? item.aadhaarDetails?.photoLink
                    : isHttpUrl(item.aadhaar?.photoLink)
                      ? item.aadhaar?.photoLink
                      : null;
                const hasDocs = !!(item.aadhaarUrl || item.panUrl || photoUrl);
                const hasAadhaarInfo = !!(aadhaarNo || aadhaarName || aadhaarDob || aadhaarAddress);
                const submittedLabel = item.submittedAt
                  ? new Date(item.submittedAt).toLocaleString(undefined, {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "—";
                const submittedFull = item.submittedAt
                  ? new Date(item.submittedAt).toLocaleString()
                  : "";
                const aadhaarTooltip = [
                  aadhaarNo ? `Aadhaar: ${aadhaarNo}` : null,
                  aadhaarName ? `Name: ${aadhaarName}` : null,
                  aadhaarDob ? `DOB: ${aadhaarDob}` : null,
                  aadhaarGender ? `Gender: ${aadhaarGender}` : null,
                  aadhaarCareOf ? `Care of: ${aadhaarCareOf}` : null,
                  aadhaarAddress ? `Address: ${aadhaarAddress}` : null,
                ]
                  .filter(Boolean)
                  .join("\n");

                return (
                  <tr key={item.id}>
                    <td>
                      <TableSerialNo number={index + 1} />
                    </td>
                    <td>
                      <IconCell icon={User} tone="blue">
                        <div className="min-w-0">
                          <ClipText value={item.name} className="text-sm font-medium text-slate-800" />
                          {item.phone ? (
                            <ClipText value={item.phone} className="text-[11px] text-slate-500" />
                          ) : null}
                        </div>
                      </IconCell>
                    </td>
                    <td>
                      <IconCell icon={Mail} tone="violet">
                        <span title={item.email} className="block break-all text-sm leading-snug text-slate-700">
                          {item.email}
                        </span>
                      </IconCell>
                    </td>
                    <td>
                      <IconCell icon={Calendar} tone="slate">
                        <span title={submittedFull || submittedLabel} className="cell-clip text-xs text-slate-600">
                          {submittedLabel}
                        </span>
                      </IconCell>
                    </td>
                    <td>
                      {hasAadhaarInfo || hasDocs ? (
                        <div className="min-w-0 space-y-1">
                          {hasAadhaarInfo ? (
                            <div
                              title={aadhaarTooltip}
                              className="w-fit max-w-full min-w-0 cursor-default rounded-md border border-slate-200 bg-slate-50 px-1.5 py-1"
                            >
                              <div className="mb-0.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                                <CreditCard className="h-3 w-3 shrink-0 text-blue-600" />
                                <span className="cell-clip">DigiLocker</span>
                              </div>
                              <ClipText
                                value={aadhaarNo}
                                mono
                                className="text-xs font-semibold tracking-wide text-slate-900"
                              />
                              <ClipText
                                value={aadhaarName}
                                className="text-[11px] text-slate-600"
                              />
                              {(aadhaarDob || aadhaarGender) && (
                                <ClipText
                                  value={[aadhaarDob, aadhaarGender].filter(Boolean).join(" · ")}
                                  className="text-[11px] text-slate-500"
                                />
                              )}
                              <ClipText
                                value={aadhaarAddress}
                                className="text-[11px] text-slate-500"
                              />
                            </div>
                          ) : null}
                          {hasDocs ? (
                            <div className="flex flex-nowrap items-center gap-1 overflow-hidden">
                              {photoUrl ? <DocumentPreviewButton label="Photo" url={photoUrl} /> : null}
                              {item.aadhaarUrl ? (
                                <DocumentPreviewButton label="Aadhaar" url={item.aadhaarUrl} />
                              ) : null}
                              {item.panUrl ? <DocumentPreviewButton label="PAN" url={item.panUrl} /> : null}
                            </div>
                          ) : null}
                        </div>
                      ) : (
                        <span className="text-sm text-slate-400">—</span>
                      )}
                    </td>
                    <td>
                      <span
                        title="Ready to approve"
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200"
                      >
                        <ShieldCheck className="h-3 w-3 shrink-0" />
                        Ready
                      </span>
                    </td>
                    <td className="!text-left">
                      <VerificationActions
                        onApprove={() => approve(item.id)}
                        onReject={() => openRejectModal(item)}
                        approveDisabled={false}
                        disabled={actingOn === item.id}
                      />
                    </td>
                  </tr>
                );
              })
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
            {(resolveAadhaarNumber(rejectModalUser) || rejectModalUser.aadhaarName) && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                {resolveAadhaarNumber(rejectModalUser) ? (
                  <div className="font-mono font-semibold text-slate-800">
                    {resolveAadhaarNumber(rejectModalUser)}
                  </div>
                ) : null}
                {rejectModalUser.aadhaarName || rejectModalUser.aadhaarDetails?.name ? (
                  <div className="mt-0.5">
                    {rejectModalUser.aadhaarName || rejectModalUser.aadhaarDetails?.name}
                  </div>
                ) : null}
              </div>
            )}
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
