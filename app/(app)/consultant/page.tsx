import ChatPanel from "@/components/consultant/ChatPanel";

export default function ConsultantPage() {
  return (
    <div className="mx-auto flex h-screen max-w-4xl flex-col p-6 lg:p-8">
      <header className="shrink-0">
        <h1 className="text-2xl font-semibold text-white">AI consultant</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          Ask about your risks, score, costs or what to fix first. Answers are based on your assessment, risk register
          and financial numbers. The same conversation is in the chat button on every page.
        </p>
      </header>
      <div className="card mt-6 min-h-0 flex-1 overflow-hidden">
        <ChatPanel />
      </div>
    </div>
  );
}
