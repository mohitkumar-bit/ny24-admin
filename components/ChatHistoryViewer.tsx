"use client";

import { Mic, Phone, ImageIcon, MapPin } from "lucide-react";

export type ChatParticipant = {
  id: string;
  name: string;
  email: string;
};

export type ChatMessage = {
  id: string;
  text: string;
  messageType: "text" | "call_request" | "image" | "audio" | "location";
  mediaUrl?: string;
  mediaDuration?: number;
  location?: { lat: number; lng: number; address?: string };
  callRequestStatus?: "pending" | "accepted" | "declined";
  createdAt: string;
  sender?: ChatParticipant | null;
  receiver?: ChatParticipant | null;
};

export type ChatConversation = {
  id: string;
  participants: Array<ChatParticipant | null>;
  lastMessageAt?: string;
  createdAt?: string;
};

function MessageContent({ message }: { message: ChatMessage }) {
  if (message.messageType === "image" && message.mediaUrl) {
    return (
      <div className="mt-2">
        <img
          src={message.mediaUrl}
          alt="Chat image"
          className="max-h-48 rounded-lg border border-slate-200 object-cover"
        />
        {message.text ? <p className="mt-2 text-sm text-slate-700">{message.text}</p> : null}
      </div>
    );
  }

  if (message.messageType === "audio" && message.mediaUrl) {
    return (
      <div className="mt-2 space-y-2">
        <div className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm text-slate-600">
          <Mic className="h-4 w-4" />
          Voice message
          {message.mediaDuration ? ` (${Math.round(message.mediaDuration)}s)` : ""}
        </div>
        <audio controls src={message.mediaUrl} className="w-full max-w-sm" />
      </div>
    );
  }

  if (message.messageType === "location" && message.location) {
    const { lat, lng, address } = message.location;
    return (
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
        target="_blank"
        rel="noreferrer"
        className="mt-2 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm text-slate-600 hover:text-orange-600"
      >
        <MapPin className="h-4 w-4" />
        {address || `${lat.toFixed(5)}, ${lng.toFixed(5)}`}
      </a>
    );
  }

  if (message.messageType === "call_request") {
    return (
      <div className="mt-2 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm text-slate-600">
        <Phone className="h-4 w-4" />
        Call request
        {message.callRequestStatus ? ` — ${message.callRequestStatus}` : ""}
      </div>
    );
  }

  if (message.text) {
    return <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{message.text}</p>;
  }

  return (
    <div className="mt-2 inline-flex items-center gap-2 text-sm text-slate-400">
      <ImageIcon className="h-4 w-4" />
      Empty message
    </div>
  );
}

type ChatHistoryViewerProps = {
  conversation?: ChatConversation | null;
  messages: ChatMessage[];
  loading?: boolean;
  error?: string;
  emptyMessage?: string;
};

export default function ChatHistoryViewer({
  conversation,
  messages,
  loading = false,
  error = "",
  emptyMessage = "No messages in this conversation.",
}: ChatHistoryViewerProps) {
  if (loading) {
    return <p className="py-8 text-center text-sm text-slate-500">Loading chat history...</p>;
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div>
      {conversation?.participants?.length ? (
        <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Participants
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {conversation.participants.map((participant) =>
              participant ? (
                <span
                  key={participant.id}
                  className="rounded-full bg-white px-3 py-1 text-sm font-medium text-slate-700 ring-1 ring-slate-200"
                >
                  {participant.name} · {participant.email}
                </span>
              ) : null
            )}
          </div>
        </div>
      ) : null}

      {messages.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">{emptyMessage}</p>
      ) : (
        <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-1">
          {messages.map((message) => (
            <div key={message.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {message.sender?.name || "Unknown user"}
                  </p>
                  <p className="text-xs text-slate-500">{message.sender?.email}</p>
                </div>
                <p className="shrink-0 text-xs text-slate-400">
                  {new Date(message.createdAt).toLocaleString()}
                </p>
              </div>
              <MessageContent message={message} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
