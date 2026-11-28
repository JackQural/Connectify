"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { CLAN_LIMITS } from "@/core/clan-rules";
import type { MessageView } from "@/core/rooms";
import { SendIcon } from "@/components/icons";
import { Avatar } from "../../../avatar";
import { newMessagesAction, postMessageAction } from "../../../rooms-actions";

/** How often the browser asks for new messages. A Realtime subscription can replace this later. */
export const POLL_MS = 2000;

const timeFormat = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

type Props = { roomId: string; returnTo: string; initial: MessageView[]; meId: string };

export function Chat({ roomId, returnTo, initial, meId }: Props) {
  const [messages, setMessages] = useState<MessageView[]>(initial);
  const [error, setError] = useState<string | null>(null);
  const [sending, startSending] = useTransition();
  const listRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  // The poll reads the newest message through a ref, so the timer runs steadily instead of
  // restarting every time a message arrives.
  const newest = useRef<MessageView | null>(initial.at(-1) ?? null);

  // Adds messages the list does not have yet, in order, de-duplicated by id (the poll overlaps on purpose).
  const merge = (incoming: MessageView[]) =>
    setMessages((current) => {
      const seen = new Set(current.map((m) => m.id));
      const fresh = incoming.filter((m) => !seen.has(m.id));
      if (fresh.length === 0) return current;
      const next = [...current, ...fresh];
      newest.current = next[next.length - 1];
      return next;
    });

  useEffect(() => {
    let stopped = false;
    const tick = async () => {
      const last = newest.current;
      try {
        const fresh = await newMessagesAction(roomId, last ? { createdAt: new Date(last.createdAt).toISOString(), id: last.id } : null);
        if (!stopped && fresh) merge(fresh);
      } catch {
        // Offline for a moment; the next tick tries again.
      }
    };
    const timer = setInterval(tick, POLL_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [roomId]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages.length]);

  const submit = (form: HTMLFormElement) => {
    if (sending) return; // one message per send, even when Enter is pressed twice
    const body = String(new FormData(form).get("body") ?? "");
    startSending(async () => {
      const result = await postMessageAction(roomId, returnTo, body);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setError(null);
      merge([result.message]); // show your own message at once
      form.reset();
    });
  };

  return (
    <div className="editorial-card flex h-[62vh] min-h-96 flex-col overflow-hidden rounded-lg">
      <div
        ref={listRef}
        role="log"
        aria-live="polite"
        aria-label="Messages"
        className="editorial-grid-bg flex-1 space-y-3.5 overflow-y-auto p-4 sm:p-5"
      >
        {messages.length === 0 && (
          <div className="flex h-full items-center justify-center">
            <p className="rounded-md border border-hairline bg-surface px-4 py-2 font-mono text-xs text-ink-subtle">
              No messages yet. Say hello.
            </p>
          </div>
        )}
        {messages.map((m) => {
          const isMe = m.author.id === meId;
          return (
            <div key={m.id} className={`flex gap-2.5 ${isMe ? "flex-row-reverse text-right" : ""}`}>
              <Avatar name={m.author.name} url={m.author.avatarUrl} size="sm" />
              <div className="max-w-[80%] space-y-1">
                <p className="font-mono text-[10px] text-ink-subtle">
                  {m.author.name} · {timeFormat.format(new Date(m.createdAt))}
                </p>
                <p
                  className={`whitespace-pre-line break-words rounded-lg border px-3.5 py-2 text-sm leading-relaxed ${
                    isMe
                      ? "border-primary-border bg-primary-soft text-ink"
                      : "border-hairline bg-surface text-ink"
                  }`}
                >
                  {m.body}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <form
        ref={formRef}
        onSubmit={(e) => {
          e.preventDefault();
          submit(e.currentTarget);
        }}
        className="flex items-center gap-2 border-t border-hairline bg-surface p-3"
        noValidate
      >
        <label htmlFor="body" className="sr-only">
          Message
        </label>
        <textarea
          id="body"
          name="body"
          rows={1}
          required
          maxLength={CLAN_LIMITS.message.max}
          placeholder="Write a message…"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "body-error" : undefined}
          className="flex-1 resize-none rounded-md border border-hairline bg-surface-low px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-primary focus:bg-surface focus:outline-none aria-[invalid=true]:border-danger-signal"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (formRef.current) submit(formRef.current);
            }
          }}
        />
        <button
          disabled={sending}
          className="tactile-btn inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-60"
        >
          <SendIcon className="h-3.5 w-3.5" />
          <span>Send</span>
        </button>
      </form>
      {error && (
        <p id="body-error" role="alert" className="bg-surface px-4 pb-3 text-xs font-medium text-danger-signal">
          {error}
        </p>
      )}
    </div>
  );
}
