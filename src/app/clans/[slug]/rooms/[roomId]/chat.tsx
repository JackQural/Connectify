"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { CLAN_LIMITS } from "@/core/clan-rules";
import type { MessageView } from "@/core/rooms";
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
    <div className="flex h-[60vh] min-h-80 flex-col rounded-xl border border-black/10 dark:border-white/15">
      <div ref={listRef} role="log" aria-live="polite" aria-label="Messages" className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && <p className="text-center text-sm opacity-60">No messages yet. Say hello.</p>}
        {messages.map((m) => (
          <div key={m.id} className={`flex gap-2 ${m.author.id === meId ? "flex-row-reverse text-right" : ""}`}>
            <Avatar name={m.author.name} url={m.author.avatarUrl} size="sm" />
            <div className="max-w-[80%]">
              <p className="text-xs opacity-60">
                {m.author.name} · {timeFormat.format(new Date(m.createdAt))}
              </p>
              <p className="whitespace-pre-line break-words rounded-xl bg-black/5 px-3 py-2 dark:bg-white/10">{m.body}</p>
            </div>
          </div>
        ))}
      </div>

      <form
        ref={formRef}
        onSubmit={(e) => {
          e.preventDefault();
          submit(e.currentTarget);
        }}
        className="flex gap-2 border-t border-black/10 p-3 dark:border-white/15"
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
          className="flex-1 resize-none rounded-lg border border-black/15 bg-transparent px-3 py-2 dark:border-white/20 aria-[invalid=true]:border-red-500"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (formRef.current) submit(formRef.current);
            }
          }}
        />
        <button disabled={sending} className="rounded-full bg-foreground px-5 py-2 font-medium text-background disabled:opacity-60">
          Send
        </button>
      </form>
      {error && (
        <p id="body-error" role="alert" className="px-4 pb-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
