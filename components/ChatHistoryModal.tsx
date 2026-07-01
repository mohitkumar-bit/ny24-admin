"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { buildQuery } from "@/lib/buildQuery";
import { getToken } from "@/lib/auth";
import Modal from "@/components/Modal";
import ChatHistoryViewer, {
  type ChatConversation,
  type ChatMessage,
} from "@/components/ChatHistoryViewer";

type ChatHistoryModalProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  conversationId?: string;
  userA?: string;
  userB?: string;
};

export default function ChatHistoryModal({
  open,
  onClose,
  title = "Chat history",
  conversationId,
  userA,
  userB,
}: ChatHistoryModalProps) {
  const [conversation, setConversation] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      return;
    }

    if (!conversationId && !(userA && userB)) {
      setError("No conversation linked to this report.");
      setConversation(null);
      setMessages([]);
      return;
    }

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const query = buildQuery({
          conversationId,
          userA,
          userB,
        });
        const data = await api<{
          conversation: ChatConversation;
          messages: ChatMessage[];
        }>(`/admin/chat/history${query}`, {}, getToken());
        setConversation(data.conversation);
        setMessages(data.messages);
      } catch (err) {
        setConversation(null);
        setMessages([]);
        setError(err instanceof Error ? err.message : "Failed to load chat history");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [open, conversationId, userA, userB]);

  return (
    <Modal open={open} onClose={onClose} title={title} wide>
      <ChatHistoryViewer
        conversation={conversation}
        messages={messages}
        loading={loading}
        error={error}
      />
    </Modal>
  );
}
