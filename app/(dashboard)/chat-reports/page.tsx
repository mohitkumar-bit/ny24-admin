"use client";

import { useEffect, useState } from "react";
import { Ban, CheckCircle, Mail, User } from "lucide-react";
////////////////////////////////////////////////////////////// CHAT HISTORY MODAL //////////////////////////////////////////////////////////////
// import { MessageSquare } from "lucide-react";
import { api } from "@/lib/api";
import { getToken } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";

////////////////////////////////////////////////////////////// CHAT HISTORY MODAL //////////////////////////////////////////////////////////////
// import ChatHistoryModal from "@/components/ChatHistoryModal";
////////////////////////////////////////////////////////////// CHAT HISTORY MODAL //////////////////////////////////////////////////////////////
import EmptyState from "@/components/EmptyState";
import { ErrorBanner, IconCell, TableSerialNo, TableWrapper } from "@/components/ui";

type ChatReport = {
  id: string;
  reason: string;
  details?: string;
  status: "pending" | "dismissed" | "account_blocked";
  adminNote?: string;
  createdAt: string;
  conversationId?: string;
  reporter?: { id: string; name: string; email: string };
  reportedUser?: { id: string; name: string; email: string; isBlocked?: boolean };
};

export default function ChatReportsPage() {
  const [reports, setReports] = useState<ChatReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<"pending" | "all">("pending");
  const [actingOn, setActingOn] = useState<string | null>(null);
  const [blockModal, setBlockModal] = useState<ChatReport | null>(null);
  //////////////////////////////////////////// CHAT HISTORY MODAL ////////////////////////////////////////////
  // const [historyModal, setHistoryModal] = useState<ChatReport | null>(null);
  const [adminNote, setAdminNote] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const query = statusFilter === "all" ? "?status=all" : "?status=pending";
      const data = await api<{ reports: ChatReport[] }>(
        `/admin/chat-reports${query}`,
        {},
        getToken()
      );
      setReports(data.reports);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const dismiss = async (reportId: string) => {
    setActingOn(reportId);
    try {
      await api(
        `/admin/chat-reports/${reportId}/dismiss`,
        {
          method: "POST",
          body: JSON.stringify({ adminNote: "Dismissed — no action taken" }),
        },
        getToken()
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Dismiss failed");
    } finally {
      setActingOn(null);
    }
  };

  const blockAccount = async () => {
    if (!blockModal) return;
    setActingOn(blockModal.id);
    try {
      await api(
        `/admin/chat-reports/${blockModal.id}/block-user`,
        {
          method: "POST",
          body: JSON.stringify({
            adminNote: adminNote.trim() || `Blocked after report: ${blockModal.reason}`,
          }),
        },
        getToken()
      );
      setBlockModal(null);
      setAdminNote("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Block failed");
    } finally {
      setActingOn(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Chat Reports"
        description="Review user reports from chat and block accounts when needed"
      />

      {error && <ErrorBanner message={error} />}

      <div className="mb-4 flex gap-2">
        <button
          onClick={() => setStatusFilter("pending")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            statusFilter === "pending"
              ? "bg-blue-600 text-white"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          Pending
        </button>
        <button
          onClick={() => setStatusFilter("all")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            statusFilter === "all"
              ? "bg-blue-600 text-white"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          All
        </button>
      </div>

      <TableWrapper>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Reported user</th>
              <th>Reporter</th>
              <th>Reason</th>
              <th>Details</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-sm text-slate-400">
                  Loading reports...
                </td>
              </tr>
            ) : reports.length === 0 ? (
              <EmptyState
                title="No reports"
                description={
                  statusFilter === "pending"
                    ? "No pending chat reports to review."
                    : "No chat reports found."
                }
              />
            ) : (
              reports.map((report, index) => (
                <tr key={report.id}>
                  <td>
                    <TableSerialNo number={index + 1} />
                  </td>
                  <td>
                    <IconCell icon={User} tone="blue">
                      {report.reportedUser?.name || "—"}
                    </IconCell>
                    {report.reportedUser?.email ? (
                      <p className="mt-1 pl-[42px] text-xs text-slate-500">
                        {report.reportedUser.email}
                      </p>
                    ) : null}
                  </td>
                  <td>
                    <div>
                      <p className="font-medium text-slate-800">
                        {report.reporter?.name || "—"}
                      </p>
                      <p className="text-xs text-slate-500">{report.reporter?.email}</p>
                    </div>
                  </td>
                  <td className="font-medium text-slate-800">{report.reason}</td>
                  <td className="max-w-[220px] truncate text-slate-600">
                    {report.details || "—"}
                  </td>
                  <td>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold uppercase ${
                        report.status === "pending"
                          ? "bg-amber-100 text-amber-700"
                          : report.status === "account_blocked"
                            ? "bg-red-100 text-red-700"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {report.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="text-sm text-slate-500">
                    {new Date(report.createdAt).toLocaleString()}
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-2">

                      {/* //////////////////////////////////////////// CHAT HISTORY MODAL //////////////////////////////////////////// */}
                      {/* <button
                        type="button"
                        onClick={() => setHistoryModal(report)}
                        className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        Chat history
                      </button> */}
                      {report.status === "pending" ? (
                        <>
                          <button
                            onClick={() => dismiss(report.id)}
                            disabled={actingOn === report.id}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                          >
                            <CheckCircle className="h-3.5 w-3.5" />
                            Dismiss
                          </button>
                          <button
                            onClick={() => {
                              setBlockModal(report);
                              setAdminNote("");
                            }}
                            disabled={actingOn === report.id}
                            className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            Block account
                          </button>
                        </>
                      ) : (
                        <span className="inline-flex items-center self-center text-xs text-slate-400">
                          {report.adminNote || "Reviewed"}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </TableWrapper>

      {/* //////////////////////////////////////////// CHAT HISTORY MODAL //////////////////////////////////////////// */}
      {/* <ChatHistoryModal
        open={!!historyModal}
        onClose={() => setHistoryModal(null)}
        title={
          historyModal
            ? `Chat: ${historyModal.reporter?.name || "Reporter"} ↔ ${historyModal.reportedUser?.name || "Reported user"}`
            : "Chat history"
        }
        conversationId={historyModal?.conversationId}
        userA={historyModal?.reporter?.id}
        userB={historyModal?.reportedUser?.id}
      /> */}

      <Modal
        open={!!blockModal}
        onClose={() => setBlockModal(null)}
        title="Block reported user"
      >
        <p className="mb-4 text-sm text-slate-600">
          Block <strong>{blockModal?.reportedUser?.name}</strong> (
          {blockModal?.reportedUser?.email})? They will not be able to log in.
        </p>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Admin note
        </label>
        <textarea
          className="mb-4 w-full rounded-xl border border-slate-200 p-3 text-sm"
          rows={3}
          value={adminNote}
          onChange={(e) => setAdminNote(e.target.value)}
          placeholder="Reason for blocking this account"
        />
        <div className="flex justify-end gap-2">
          <button
            onClick={() => setBlockModal(null)}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600"
          >
            Cancel
          </button>
          <button
            onClick={blockAccount}
            disabled={actingOn === blockModal?.id}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            {actingOn === blockModal?.id ? "Blocking..." : "Confirm block"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
