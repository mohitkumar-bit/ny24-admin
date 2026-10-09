"use client";

import { useCallback, useEffect, useState } from "react";
import { MessageSquare, User } from "lucide-react";
import { api } from "@/lib/api";
import { buildQuery } from "@/lib/buildQuery";
import { getToken } from "@/lib/auth";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import PageHeader from "@/components/PageHeader";
import FilterBar from "@/components/FilterBar";
import TablePagination from "@/components/TablePagination";
import EmptyState from "@/components/EmptyState";
import ChatHistoryViewer, {
  type ChatConversation,
  type ChatMessage,
} from "@/components/ChatHistoryViewer";
import { ErrorBanner, IconCell, TableSerialNo, TableWrapper } from "@/components/ui";

type ConversationListItem = {
  id: string;
  participants: Array<{ id: string; name: string; email: string } | null>;
  lastMessage?: {
    text: string;
    messageType: string;
    createdAt: string;
  } | null;
  lastMessageAt?: string;
  createdAt: string;
};

const LIMIT = 15;

function previewText(conversation: ConversationListItem) {
  const lastMessage = conversation.lastMessage;
  if (!lastMessage) return "No messages yet";

  if (lastMessage.messageType === "image") return "Image message";
  if (lastMessage.messageType === "audio") return "Voice message";
  if (lastMessage.messageType === "call_request") return "Call request";
  if (lastMessage.messageType === "location") return "Shared location";

  return lastMessage.text || "Message";
}

export default function ChatHistoryPage() {
  const [conversations, setConversations] = useState<ConversationListItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedConversation, setSelectedConversation] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState("");
  const [messageError, setMessageError] = useState("");

  const debouncedSearch = useDebouncedValue(search);

  const loadConversations = useCallback(async () => {
    setLoadingList(true);
    setError("");
    try {
      const qs = buildQuery({ search: debouncedSearch, page, limit: LIMIT });
      const data = await api<{
        conversations: ConversationListItem[];
        total: number;
      }>(`/admin/chat/conversations${qs}`, {}, getToken());
      setConversations(data.conversations);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load conversations");
    } finally {
      setLoadingList(false);
    }
  }, [debouncedSearch, page]);

  const loadMessages = useCallback(async (conversationId: string) => {
    setLoadingMessages(true);
    setMessageError("");
    try {
      const data = await api<{
        conversation: ChatConversation;
        messages: ChatMessage[];
      }>(`/admin/chat/conversations/${conversationId}/messages`, {}, getToken());
      setSelectedConversation(data.conversation);
      setMessages(data.messages);
    } catch (err) {
      setSelectedConversation(null);
      setMessages([]);
      setMessageError(err instanceof Error ? err.message : "Failed to load messages");
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  useEffect(() => {
    if (selectedId) {
      loadMessages(selectedId);
    } else {
      setSelectedConversation(null);
      setMessages([]);
      setMessageError("");
    }
  }, [selectedId, loadMessages]);

  return (
    <div>
      <PageHeader
        title="Chat History"
        description="Browse user conversations and read full message threads"
      />

      {error && <ErrorBanner message={error} />}

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by user name or email..."
        onClear={() => setSearch("")}
        total={total}
        loading={loadingList}
        activeFilterCount={search ? 1 : 0}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <TableWrapper>
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Participants</th>
                <th>Last message</th>
                <th>Updated</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loadingList ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-sm text-slate-400">
                    Loading conversations...
                  </td>
                </tr>
              ) : conversations.length === 0 ? (
                <EmptyState
                  title="No conversations"
                  description="Try another search term or wait for users to start chatting."
                />
              ) : (
                conversations.map((conversation, index) => (
                  <tr
                    key={conversation.id}
                    className={selectedId === conversation.id ? "bg-blue-50/60" : undefined}
                  >
                    <td>
                      <TableSerialNo number={(page - 1) * LIMIT + index + 1} />
                    </td>
                    <td>
                      <div className="space-y-2">
                        {conversation.participants.map((participant) =>
                          participant ? (
                            <div key={participant.id}>
                              <IconCell icon={User} tone="blue">
                                {participant.name}
                              </IconCell>
                              <p className="mt-1 pl-[42px] text-xs text-slate-500">{participant.email}</p>
                            </div>
                          ) : null
                        )}
                      </div>
                    </td>
                    <td className="max-w-[240px] truncate text-sm text-slate-600">
                      {previewText(conversation)}
                    </td>
                    <td className="text-sm text-slate-500">
                      {conversation.lastMessageAt
                        ? new Date(conversation.lastMessageAt).toLocaleString()
                        : new Date(conversation.createdAt).toLocaleString()}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => setSelectedId(conversation.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        View chat
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <TablePagination page={page} total={total} limit={LIMIT} onPageChange={setPage} />
        </TableWrapper>

        <div className="panel-card p-5">
          <div className="mb-4 border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900">Message thread</h2>
            <p className="mt-1 text-sm text-slate-500">
              {selectedId
                ? "Full conversation history for the selected chat."
                : "Select a conversation to view messages."}
            </p>
          </div>

          {!selectedId ? (
            <p className="py-12 text-center text-sm text-slate-500">
              Choose a conversation from the list to read chat history.
            </p>
          ) : (
            <ChatHistoryViewer
              conversation={selectedConversation}
              messages={messages}
              loading={loadingMessages}
              error={messageError}
            />
          )}
        </div>
      </div>
    </div>
  );
}
