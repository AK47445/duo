"use client";

import { withBase } from "@/lib/basePath";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { demoAnswers } from "@/lib/assessment";
import { buildContext } from "@/lib/consultant";
import { defaultProfile, type CompanyProfile } from "@/lib/financial";
import { REGISTER_KEY, sampleRegister, type RegisterRisk } from "@/lib/register";
import { PROFILE_KEY, readJson, readSavedAnswers } from "@/lib/storage";

export type ChatMessage = { role: "user" | "assistant"; content: string };
export type ConsultantMode = "claude" | "builtin" | null;

const CHAT_KEY = "risklens.consultant.v1";

type ConsultantState = {
  messages: ChatMessage[];
  pending: boolean;
  mode: ConsultantMode;
  open: boolean;
  setOpen: (open: boolean) => void;
  send: (text: string) => Promise<void>;
  clear: () => void;
  stop: () => void;
};

const Ctx = createContext<ConsultantState | null>(null);

export function useConsultant() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useConsultant must be used inside ConsultantProvider");
  return c;
}

/** Snapshot of the user's latest data, read fresh from this browser at send time. */
function currentContext() {
  const saved = readSavedAnswers();
  const profile = { ...defaultProfile, ...(readJson<CompanyProfile>(PROFILE_KEY) ?? {}) };
  const register = readJson<RegisterRisk[]>(REGISTER_KEY) ?? sampleRegister();
  return buildContext(profile.name, saved ?? demoAnswers, !saved, profile, register);
}

export default function ConsultantProvider({ children }: { children: React.ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState(false);
  const [mode, setMode] = useState<ConsultantMode>(null);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // Keep the conversation for this browser tab session.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(CHAT_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from sessionStorage
      if (saved) setMessages(JSON.parse(saved));
    } catch {
      // ignore
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded && !pending) sessionStorage.setItem(CHAT_KEY, JSON.stringify(messages));
  }, [messages, pending, loaded]);

  const send = useCallback(
    async (text: string) => {
      const question = text.trim();
      if (!question || pending) return;
      const history: ChatMessage[] = [...messages, { role: "user", content: question }];
      setMessages([...history, { role: "assistant", content: "" }]);
      setPending(true);

      const controller = new AbortController();
      abortRef.current = controller;
      const append = (chunk: string) =>
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          next[next.length - 1] = { ...last, content: last.content + chunk };
          return next;
        });

      try {
        const res = await fetch(withBase("/api/consultant"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history, context: currentContext() }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) throw new Error(await res.text());
        setMode((res.headers.get("X-Consultant-Mode") as ConsultantMode) ?? null);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          append(decoder.decode(value, { stream: true }));
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") append("Something went wrong reaching the consultant. Please try again.");
      } finally {
        abortRef.current = null;
        setPending(false);
      }
    },
    [messages, pending]
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);
  const clear = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
  }, []);

  return (
    <Ctx.Provider value={{ messages, pending, mode, open, setOpen, send, clear, stop }}>{children}</Ctx.Provider>
  );
}
