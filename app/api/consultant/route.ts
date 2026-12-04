import Anthropic from "@anthropic-ai/sdk";
import { connection } from "next/server";
import { SYSTEM_PROMPT, builtInAnswer, type ConsultantContext } from "@/lib/consultant";

type ChatMessage = { role: "user" | "assistant"; content: string };

const MAX_MESSAGES = 20;
const MAX_CHARS = 4000;
const MAX_CONTEXT_BYTES = 40_000;

// Claude costs money per question, and this route is public. Keep it cheap and hard to abuse.
const MODEL = process.env.CONSULTANT_MODEL || "claude-sonnet-5-5";
const MAX_ANSWER_TOKENS = 2000;
const LIMIT_PER_WINDOW = 15; // questions per visitor
const WINDOW_MS = 10 * 60 * 1000; // every 10 minutes

/** Simple per-visitor limit. Per server instance, which is enough to stop one person running up the bill. */
const recent = new Map<string, number[]>();
function overLimit(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= LIMIT_PER_WINDOW) return true;
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) recent.clear(); // don't grow forever
  return false;
}

/** Claude is used only when credentials are configured; otherwise the built-in answers run. */
function hasClaudeCredentials() {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

function textStream(produce: (write: (s: string) => void) => Promise<void>) {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        await produce((s) => controller.enqueue(encoder.encode(s)));
      } finally {
        controller.close();
      }
    },
  });
}

/** Stream the built-in answer word by word so it feels like the AI mode. */
function builtInStream(question: string, context: ConsultantContext) {
  const answer = builtInAnswer(question, context);
  return textStream(async (write) => {
    for (const piece of answer.split(/(\s+)/)) {
      write(piece);
      await new Promise((r) => setTimeout(r, 8));
    }
  });
}

function claudeStream(messages: ChatMessage[], context: ConsultantContext) {
  const client = new Anthropic();
  return textStream(async (write) => {
    try {
      const stream = client.beta.messages.stream({
        model: MODEL,
        max_tokens: MAX_ANSWER_TOKENS,
        // If Claude declines on a safety classifier, the API retries on a fallback model in the same call.
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        cache_control: { type: "ephemeral" },
        system: [
          { type: "text", text: SYSTEM_PROMPT },
          { type: "text", text: `Company data snapshot (JSON):\n${JSON.stringify(context)}` },
        ],
        messages,
      });

      for await (const event of stream) {
        if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
          write(event.delta.text);
        }
      }

      const final = await stream.finalMessage();
      if (final.stop_reason === "refusal") {
        write("\n\nI can't help with that one. Try asking about your risks, score, or what to fix first.");
      } else if (final.stop_reason === "max_tokens") {
        write("\n\n_(Answer cut off. Ask me to continue.)_");
      }
    } catch (err) {
      if (err instanceof Anthropic.AuthenticationError) {
        write("The Claude API key isn't valid. Check ANTHROPIC_API_KEY in .env.local and restart the dev server.");
      } else if (err instanceof Anthropic.RateLimitError) {
        write("The AI is getting too many requests right now. Wait a moment and try again.");
      } else if (err instanceof Anthropic.APIError) {
        write(`The AI service returned an error (${err.status ?? "unknown"}). Try again in a moment.`);
      } else {
        write("Couldn't reach the AI service. Check your internet connection and try again.");
      }
      console.error("[consultant]", err);
    }
  });
}

/** Which engine answers questions. Never reveals the key itself. */
export async function GET() {
  // Read the environment at request time, not at build time.
  await connection();
  return Response.json({ mode: hasClaudeCredentials() ? "claude" : "builtin" });
}

export async function POST(request: Request) {
  let body: { messages?: unknown; context?: unknown };
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const messages = Array.isArray(body.messages)
    ? (body.messages as ChatMessage[])
        .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim())
        .slice(-MAX_MESSAGES)
        .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }))
    : [];

  // Conversation must start with the user and end with the user's new question.
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return new Response("Expected a user message", { status: 400 });
  }

  const context = body.context as ConsultantContext | undefined;
  if (!context || typeof context !== "object" || JSON.stringify(context).length > MAX_CONTEXT_BYTES) {
    return new Response("Missing or oversized context", { status: 400 });
  }

  // Over the limit: answer from the built-in engine instead of refusing, so the chat keeps working.
  const mode = hasClaudeCredentials() && !overLimit(request) ? "claude" : "builtin";
  const stream =
    mode === "claude" ? claudeStream(messages, context) : builtInStream(messages[messages.length - 1].content, context);

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Consultant-Mode": mode,
    },
  });
}
