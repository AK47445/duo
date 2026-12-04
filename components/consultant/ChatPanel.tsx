"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, Square, Trash2 } from "lucide-react";
import { useConsultant } from "./ConsultantProvider";
import Markdown from "./Markdown";

export const suggestions = [
  "What should we fix first?",
  "What's our biggest risk?",
  "How much could ransomware cost us?",
  "Give me an executive summary",
];

export default function ChatPanel({ compact = false }: { compact?: boolean }) {
  const { messages, pending, mode, send, clear, stop } = useConsultant();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const submit = (text = input) => {
    if (!text.trim() || pending) return;
    setInput("");
    void send(text);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Messages */}
      <div ref={scrollRef} className={`min-h-0 flex-1 space-y-4 overflow-y-auto ${compact ? "p-4" : "p-6"}`}>
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <span className="rounded-full bg-cyan-400/10 p-3 text-cyan-300">
              <Bot className="h-6 w-6" />
            </span>
            <p className="mt-3 font-medium text-white">Ask about your security</p>
            <p className="mt-1 max-w-xs text-sm text-slate-400">
              Answers use your assessment, risk register and financial numbers.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => submit(s)}
                  className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-md bg-cyan-500/20 px-4 py-2.5 text-sm text-cyan-50">
                  {m.content}
                </p>
              </div>
            ) : (
              <div key={i} className="flex gap-3">
                <span className="mt-0.5 h-7 w-7 shrink-0 rounded-full bg-cyan-400/10 p-1.5 text-cyan-300">
                  <Bot className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1 text-sm leading-relaxed text-slate-300">
                  {m.content ? (
                    <Markdown text={m.content} />
                  ) : (
                    <span className="inline-flex gap-1 py-2" aria-label="Thinking">
                      {[0, 1, 2].map((d) => (
                        <span
                          key={d}
                          className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500"
                          style={{ animationDelay: `${d * 150}ms` }}
                        />
                      ))}
                    </span>
                  )}
                </div>
              </div>
            )
          )
        )}
      </div>

      {/* Input */}
      <div className={`border-t border-white/10 ${compact ? "p-3" : "p-4"}`}>
        <div className="flex items-end gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-2 focus-within:border-cyan-400">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            rows={1}
            placeholder="Ask the consultant…"
            className="max-h-32 min-h-[36px] flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-white outline-none placeholder:text-slate-500"
          />
          {pending ? (
            <button
              onClick={stop}
              className="rounded-lg bg-white/10 p-2 text-slate-200 hover:bg-white/15"
              aria-label="Stop answer"
            >
              <Square className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={() => submit()}
              disabled={!input.trim()}
              className="rounded-lg bg-cyan-500 p-2 text-slate-950 hover:bg-cyan-400 disabled:opacity-30"
              aria-label="Send"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="mt-2 flex items-center justify-between px-1 text-[11px] text-slate-500">
          <span>
            {mode === "claude"
              ? "Powered by Claude"
              : mode === "builtin"
                ? "Built-in mode: add a Claude API key for open-ended answers"
                : "Answers use your saved data in this browser"}
          </span>
          {messages.length > 0 && (
            <button onClick={clear} className="flex items-center gap-1 hover:text-slate-300">
              <Trash2 className="h-3 w-3" /> Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
