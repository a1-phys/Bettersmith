"use client";

import { useState } from "react";

type ChatMessage = { role: "user" | "assistant"; content: string };

export function CoachChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || pending) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: text },
    ];
    setMessages(nextMessages);
    setInput("");
    setPending(true);
    setError(null);

    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }

      setMessages([
        ...nextMessages,
        { role: "assistant", content: data.reply as string },
      ]);
    } catch {
      setError("Could not reach the coach. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex h-[70vh] w-full max-w-2xl flex-col rounded-xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900/30 dark:shadow-none">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <p className="text-sm text-stone-500">
            Ask your coach anything — habits, motivation, getting unstuck.
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={
              m.role === "user"
                ? "ml-auto max-w-[80%] rounded-lg bg-amber-500 px-3 py-2 text-sm font-medium text-stone-950 shadow-sm"
                : "mr-auto max-w-[80%] rounded-lg bg-stone-100 px-3 py-2 text-sm text-stone-900 dark:bg-stone-900 dark:text-white"
            }
          >
            {m.content}
          </div>
        ))}
        {pending && (
          <div className="mr-auto max-w-[80%] rounded-lg bg-stone-100 px-3 py-2 text-sm text-stone-500 dark:bg-stone-900">
            Thinking…
          </div>
        )}
        {error && <p className="text-sm text-red-400">{error}</p>}
      </div>
      <form
        onSubmit={sendMessage}
        className="flex gap-2 border-t border-stone-200 p-3 dark:border-stone-800"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Message your coach…"
          maxLength={4000}
          className="flex-1 rounded-md border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 px-3 py-2 text-sm text-stone-900 dark:text-white outline-none focus:border-amber-500/60"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-amber-500 px-4 py-2 text-sm font-medium text-stone-950 hover:bg-amber-400 disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}
