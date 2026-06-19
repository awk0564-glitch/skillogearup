"use client";

import { useEffect, useState } from "react";

type Message = {
  id: number;
  author: string;
  text: string;
  time: string;
};

export default function ChatPanel() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    async function loadMessages() {
      try {
        const response = await fetch("/api/chat");
        const data = await response.json();
        setMessages(data.messages ?? []);
      } catch (error) {
        console.warn("Chat API failed", error);
        setStatus("Unable to load chat at the moment.");
      } finally {
        setLoading(false);
      }
    }

    loadMessages();
  }, []);

  const handleSend = async () => {
    if (!draft.trim()) {
      return;
    }

    setStatus("Sending your question...");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author: "Student", text: draft.trim() }),
      });

      const data = await response.json();

      if (data?.messages) {
        setMessages((current) => [...current, ...data.messages]);
        setDraft("");
        setStatus("Coach replied successfully.");
      } else {
        setStatus("Could not send message. Try again.");
      }
    } catch (error) {
      console.warn("Failed to send chat message", error);
      setStatus("Unable to send your message right now.");
    }
  };

  return (
    <section className="space-y-6 rounded-[2rem] border border-slate-800/80 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
      <div>
        <p className="text-sm uppercase tracking-[0.25em] text-brand-100">Coach chat</p>
        <h2 className="mt-4 text-3xl font-semibold text-white">Ask questions, get feedback</h2>
        <p className="mt-3 max-w-2xl text-slate-400">
          Ask the coach about typing technique, academic practice, or how to improve soft skills.
        </p>
      </div>

      <div className="space-y-4 rounded-3xl bg-slate-950/90 p-6">
        <div className="space-y-4">
          {loading ? (
            <p className="text-slate-400">Loading chat...</p>
          ) : (
            messages.map((message) => (
              <div key={message.id} className="rounded-3xl bg-slate-900/90 p-4">
                <div className="flex items-center justify-between gap-3 text-sm text-slate-400">
                  <span className="font-semibold text-white">{message.author}</span>
                  <span>{message.time}</span>
                </div>
                <p className="mt-3 text-slate-200">{message.text}</p>
              </div>
            ))
          )}
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <textarea
            rows={3}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="w-full resize-none rounded-3xl border border-slate-800 bg-slate-950/90 p-4 text-slate-100 outline-none ring-2 ring-slate-800 transition focus:ring-brand-500"
            placeholder="Ask the coach about typing practice, accuracy drills, or learning goals..."
          />
          <button
            onClick={handleSend}
            className="self-end rounded-3xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-400"
          >
            Send message
          </button>
          {status ? <p className="text-sm text-slate-400">{status}</p> : null}
        </div>
      </div>
    </section>
  );
}
