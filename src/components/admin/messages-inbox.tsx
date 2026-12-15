"use client";

import { useState } from "react";
import {
  Check,
  Inbox,
  Loader2,
  Mail,
  MailOpen,
  Reply,
  RefreshCw,
  Send,
  TriangleAlert,
  Trash2,
} from "lucide-react";
import { cn, formatFullDate } from "@/lib/utils";
import { adminRequest, AdminRequestError } from "@/lib/admin/client";
import {
  AdminAlert,
  AdminButton,
  AdminCard,
  AdminSectionTitle,
} from "@/components/admin/ui";

export interface Message {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
  reply_body: string | null;
  replied_at: string | null;
}

interface SentReply {
  reply_body: string | null;
  replied_at: string | null;
}

function MessageReply({
  message,
  onSent,
}: {
  message: Message;
  onSent: (reply: SentReply) => void;
}) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(!message.replied_at);

  const send = async () => {
    const body = text.trim();
    if (!body) {
      setError("Please write a reply before sending.");
      return;
    }
    setSending(true);
    setError(null);
    try {
      const data = await adminRequest<{ ok: boolean; item: SentReply }>(
        `/api/admin/messages/${message.id}/reply`,
        { method: "POST", body: { body } }
      );
      onSent(data.item);
      setText("");
      setComposerOpen(false);
    } catch (err) {
      setError(
        err instanceof AdminRequestError ? err.message : "Could not send the reply."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mt-5 border-t border-line pt-5">
      {message.replied_at ? (
        <div className="rounded-xl border border-[#C6E2D5] bg-[#EFF7F2] px-4 py-3">
          <p className="flex items-center gap-2 text-xs font-medium text-emerald-deep">
            <Check className="h-3.5 w-3.5" />
            Replied {formatFullDate(message.replied_at)}
          </p>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink/80">
            {message.reply_body}
          </p>
        </div>
      ) : null}

      {composerOpen ? (
        <div className="mt-3">
          <textarea
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Write your reply to ${message.name}…`}
            className="w-full rounded-xl border border-line bg-paper px-3.5 py-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-emerald focus:ring-2 focus:ring-emerald/15"
          />
          {error ? (
            <div className="mt-3">
              <AdminAlert tone="error">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </AdminAlert>
            </div>
          ) : null}
          <div className="mt-3 flex items-center gap-3">
            <AdminButton onClick={() => void send()} disabled={sending}>
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {sending ? "Sending…" : "Send reply"}
            </AdminButton>
            {message.replied_at ? (
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="text-sm text-muted transition-colors hover:text-ink"
              >
                Cancel
              </button>
            ) : null}
            <span className="text-xs text-muted">
              Sent to {message.email} — saved in your inbox history.
            </span>
          </div>
        </div>
      ) : message.replied_at ? (
        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          className="mt-3 text-sm text-emerald transition-colors hover:text-emerald-deep"
        >
          Send another reply
        </button>
      ) : null}
    </div>
  );
}

export function MessagesInbox({ initialMessages }: { initialMessages: Message[] }) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const load = async () => {
    try {
      const data = await adminRequest<{ items: Message[] }>("/api/admin/messages");
      setMessages(data.items ?? []);
      setError(null);
    } catch (err) {
      setError(
        err instanceof AdminRequestError ? err.message : "Could not load messages."
      );
    }
  };

  const refresh = async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  };

  const open = async (message: Message) => {
    setActiveId((prev) => (prev === message.id ? null : message.id));
    if (!message.is_read) {
      try {
        await adminRequest(`/api/admin/messages/${message.id}`, {
          method: "PATCH",
          body: { is_read: true },
        });
        setMessages((prev) =>
          prev.map((m) => (m.id === message.id ? { ...m, is_read: true } : m))
        );
      } catch {
        /* reading still works locally even if the flag update fails */
      }
    }
  };

  const toggleRead = async (message: Message) => {
    setBusyId(message.id);
    try {
      await adminRequest(`/api/admin/messages/${message.id}`, {
        method: "PATCH",
        body: { is_read: !message.is_read },
      });
      setMessages((prev) =>
        prev.map((m) => (m.id === message.id ? { ...m, is_read: !m.is_read } : m))
      );
    } catch (err) {
      setError(err instanceof AdminRequestError ? err.message : "Could not update.");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (message: Message) => {
    if (!window.confirm(`Delete the message from ${message.name}?`)) return;
    setBusyId(message.id);
    try {
      await adminRequest(`/api/admin/messages/${message.id}`, { method: "DELETE" });
      setMessages((prev) => prev.filter((m) => m.id !== message.id));
    } catch (err) {
      setError(err instanceof AdminRequestError ? err.message : "Could not delete.");
    } finally {
      setBusyId(null);
    }
  };

  const visible = filter === "unread" ? messages.filter((m) => !m.is_read) : messages;
  const unreadCount = messages.filter((m) => !m.is_read).length;

  return (
    <div className="space-y-5">
      {error ? (
        <AdminAlert tone="error">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </AdminAlert>
      ) : null}

      <AdminCard>
        <AdminSectionTitle
          title="Messages"
          description="Enquiries submitted through the public contact form."
          action={
            <div className="flex items-center gap-2">
              <div className="flex rounded-full border border-line p-0.5">
                {(["all", "unread"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setFilter(value)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors",
                      filter === value
                        ? "bg-ink text-white"
                        : "text-muted hover:text-ink"
                    )}
                  >
                    {value}
                    {value === "unread" && unreadCount > 0 ? ` (${unreadCount})` : ""}
                  </button>
                ))}
              </div>
              <AdminButton tone="neutral" onClick={() => void refresh()} title="Refresh">
                <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
              </AdminButton>
            </div>
          }
        />

        {visible.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-bone text-muted">
              <Inbox className="h-5 w-5" />
            </span>
            <p className="mt-4 text-sm text-muted">
              {filter === "unread" ? "No unread messages." : "No messages yet."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {visible.map((message) => {
              const isOpen = activeId === message.id;
              return (
                <li key={message.id}>
                  <div className="flex flex-wrap items-center gap-4 px-6 py-4">
                    <button
                      type="button"
                      onClick={() => void open(message)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-center gap-2">
                        {!message.is_read ? (
                          <span className="h-2 w-2 rounded-full bg-emerald" aria-hidden />
                        ) : null}
                        <p
                          className={cn(
                            "truncate",
                            message.is_read
                              ? "text-sm text-ink/70"
                              : "text-sm font-semibold text-ink"
                          )}
                        >
                          {message.subject}
                        </p>
                        {message.replied_at ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#EFF7F2] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-emerald-deep">
                            <Check className="h-3 w-3" />
                            Replied
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 truncate text-xs text-muted">
                        {message.name} · {message.email} ·{" "}
                        {formatFullDate(message.created_at)}
                      </p>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <AdminButton
                        tone="neutral"
                        className="px-3"
                        onClick={() => void toggleRead(message)}
                        disabled={busyId === message.id}
                        title={message.is_read ? "Mark as unread" : "Mark as read"}
                      >
                        {message.is_read ? (
                          <MailOpen className="h-4 w-4" />
                        ) : (
                          <Mail className="h-4 w-4" />
                        )}
                      </AdminButton>
                      <a
                        href={`mailto:${message.email}?subject=${encodeURIComponent(
                          `Re: ${message.subject}`
                        )}`}
                        className="inline-flex h-10 items-center justify-center rounded-full border border-ink/15 bg-paper px-3 text-ink transition-colors hover:border-ink/40"
                        title="Reply by email"
                      >
                        <Reply className="h-4 w-4" />
                      </a>
                      <AdminButton
                        tone="danger"
                        className="px-3"
                        onClick={() => void remove(message)}
                        disabled={busyId === message.id}
                        title="Delete message"
                      >
                        <Trash2 className="h-4 w-4" />
                      </AdminButton>
                    </div>
                  </div>

                  {isOpen ? (
                    <div className="border-t border-line bg-bone/60 px-6 py-5">
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink/80">
                        {message.message}
                      </p>
                      <MessageReply
                        message={message}
                        onSent={(reply) =>
                          setMessages((prev) =>
                            prev.map((m) =>
                              m.id === message.id
                                ? { ...m, ...reply, is_read: true }
                                : m
                            )
                          )
                        }
                      />
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </AdminCard>
    </div>
  );
}
