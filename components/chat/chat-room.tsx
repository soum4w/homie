"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Ably from "ably";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  Clock01Icon,
  SentIcon,
} from "@hugeicons/core-free-icons";
import type { RetentionMode } from "@/generated/prisma/enums";
import {
  sendMessageAction,
  updateRetentionModeAction,
  type SerializedMessage,
} from "@/actions/chat.actions";
import { RETENTION_OPTIONS, getInitials } from "@/lib/constants";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ReportBlockActions } from "@/components/safety/report-block-actions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const RETENTION_SELECT_ITEMS = RETENTION_OPTIONS.map((o) => ({
  value: o.value,
  label: `Keep ${o.label}`,
}));

interface ChatPartner {
  id: string;
  name: string;
  location: string;
  photoUrl: string | null;
}

export function ChatRoom({
  conversationId,
  currentUserId,
  partner,
  initialRetentionMode,
  initialMessages,
}: {
  conversationId: string;
  currentUserId: string;
  partner: ChatPartner;
  initialRetentionMode: RetentionMode;
  initialMessages: SerializedMessage[];
}) {
  const router = useRouter();
  const [messages, setMessages] = useState<SerializedMessage[]>(initialMessages);
  const [retentionMode, setRetentionMode] =
    useState<RetentionMode>(initialRetentionMode);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [updatingRetention, setUpdatingRetention] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [realtimeStatus, setRealtimeStatus] = useState<
    "connecting" | "live" | "offline"
  >("connecting");
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // Periodically filter out messages whose expiresAt has passed
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setMessages((prev) => prev.filter((m) => new Date(m.expiresAt).getTime() > now));
    }, 30_000);
    return () => clearInterval(interval);
  }, []);

  // Connect to Ably real-time channel via server token auth
  useEffect(() => {
    let disposed = false;

    const client = new Ably.Realtime({
      authUrl: "/api/ably/token",
      autoConnect: true,
    });

    const channel = client.channels.get(`chat:${conversationId}`);

    const onConnected = () => {
      if (!disposed) setRealtimeStatus("live");
    };
    const onDisconnected = () => {
      if (!disposed) setRealtimeStatus("offline");
    };

    client.connection.on("connected", onConnected);
    client.connection.on("disconnected", onDisconnected);
    client.connection.on("failed", onDisconnected);

    const handleIncomingMessage = (msg: Ably.Message) => {
      if (disposed) return;
      const data = msg.data as SerializedMessage | undefined;
      if (!data?.id) return;
      if (new Date(data.expiresAt).getTime() <= Date.now()) return;

      setMessages((prev) => {
        if (prev.some((m) => m.id === data.id)) return prev;
        return [...prev, data];
      });
    };

    const handleRetentionUpdate = (msg: Ably.Message) => {
      if (disposed) return;
      const data = msg.data as
        | { retentionMode?: RetentionMode; updatedBy?: string }
        | undefined;
      if (!data?.retentionMode) return;
      setRetentionMode(data.retentionMode);
      const label = data.retentionMode === "DAYS_7" ? "7 days" : "1 day";
      setNotice(
        `${data.updatedBy ?? "Chat"} changed auto-delete to ${label} for new messages.`
      );
      setTimeout(() => {
        if (!disposed) setNotice(null);
      }, 5000);
    };

    // React Strict Mode mounts -> cleans up -> remounts in dev; closing the
    // connection while subscribe() is still attaching rejects its promise.
    channel.subscribe("message", handleIncomingMessage).catch((err) => {
      if (!disposed) {
        console.error("Ably message subscribe failed:", err);
        setRealtimeStatus("offline");
      }
    });
    channel.subscribe("retention-updated", handleRetentionUpdate).catch((err) => {
      if (!disposed) {
        console.error("Ably retention subscribe failed:", err);
      }
    });

    return () => {
      disposed = true;
      channel.unsubscribe("message", handleIncomingMessage);
      channel.unsubscribe("retention-updated", handleRetentionUpdate);
      client.connection.off("connected", onConnected);
      client.connection.off("disconnected", onDisconnected);
      client.connection.off("failed", onDisconnected);
      if (
        client.connection.state !== "closed" &&
        client.connection.state !== "closing"
      ) {
        client.close();
      }
    };
  }, [conversationId]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || sending) return;

    setError(null);
    setSending(true);
    setDraft("");

    const res = await sendMessageAction({
      conversationId,
      content: trimmed,
    });

    setSending(false);

    if (res.error) {
      setError(res.error);
      setDraft(trimmed);
      return;
    }

    if (res.message) {
      const saved = res.message;
      setMessages((prev) => {
        if (prev.some((m) => m.id === saved.id)) return prev;
        return [...prev, saved];
      });
    }
  }

  async function handleRetentionChange(next: string | null) {
    if (next !== "DAY_1" && next !== "DAYS_7") return;
    if (next === retentionMode) return;

    setError(null);
    setUpdatingRetention(true);
    const res = await updateRetentionModeAction({
      conversationId,
      retentionMode: next,
    });
    setUpdatingRetention(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    if (res.retentionMode) {
      setRetentionMode(res.retentionMode);
      const label = res.retentionMode === "DAYS_7" ? "7 days" : "1 day";
      setNotice(`New messages will now be deleted after ${label}.`);
      setTimeout(() => setNotice(null), 5000);
    }
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem-4rem)] flex-col bg-background md:h-screen">
      {/* Header */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b bg-card px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/chats"
            className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Back to chats"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="size-5" />
          </Link>

          <Avatar
            src={partner.photoUrl}
            alt={partner.name}
            fallback={getInitials(partner.name)}
          />

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold">{partner.name}</p>
              <Badge
                variant={realtimeStatus === "live" ? "success" : "outline"}
                className="text-[10px] px-1.5 py-0"
              >
                {realtimeStatus === "live"
                  ? "Live"
                  : realtimeStatus === "connecting"
                    ? "Connecting"
                    : "Offline"}
              </Badge>
            </div>
            {partner.location && (
              <p className="truncate text-xs text-muted-foreground">
                {partner.location}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <HugeiconsIcon
              icon={Clock01Icon}
              strokeWidth={2}
              className="hidden size-4 text-muted-foreground sm:block"
            />
            <Select
              value={retentionMode}
              onValueChange={handleRetentionChange}
              items={RETENTION_SELECT_ITEMS}
              disabled={updatingRetention}
            >
              <SelectTrigger size="sm" className="w-[130px]">
                <SelectValue placeholder="Keep for..." />
              </SelectTrigger>
              <SelectContent>
                {RETENTION_SELECT_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <ReportBlockActions
            targetUserId={partner.id}
            targetName={partner.name}
            compact
            onBlocked={() => {
              router.push("/chats");
              router.refresh();
            }}
          />
        </div>
      </header>

      {/* Notice banner */}
      {notice && (
        <div className="shrink-0 border-b bg-muted/60 px-4 py-1.5 text-center text-xs text-muted-foreground">
          {notice}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        <p className="mx-auto max-w-md rounded-xl bg-muted/50 px-3 py-2 text-center text-[11px] text-muted-foreground">
          Text-only chat. Either of you can switch auto-delete between{" "}
          <strong>1 day</strong> and <strong>7 days</strong> for new messages.
        </p>

        {messages.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            No messages yet. Say hi to start the conversation!
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderId === currentUserId;
            return (
              <div
                key={msg.id}
                className={`flex ${isMine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-xs sm:max-w-[65%] ${
                    isMine
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                  <p
                    className={`mt-1 text-[10px] ${
                      isMine
                        ? "text-primary-foreground/70"
                        : "text-muted-foreground"
                    }`}
                  >
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}{" "}
                    · Deletes{" "}
                    {new Date(msg.expiresAt).toLocaleDateString([], {
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSend}
        className="shrink-0 space-y-2 border-t bg-card px-4 py-3"
      >
        {error && (
          <p className="rounded-md bg-destructive/10 px-3 py-1.5 text-xs text-destructive">
            {error}
          </p>
        )}
        <div className="flex items-center gap-2">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={2000}
            placeholder="Write a text message..."
            disabled={sending}
            autoComplete="off"
          />
          <Button
            type="submit"
            size="icon"
            disabled={sending || !draft.trim()}
            aria-label="Send message"
            className="shrink-0 rounded-full"
          >
            <HugeiconsIcon icon={SentIcon} strokeWidth={2} className="size-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
