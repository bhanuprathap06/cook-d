import { NextRequest } from "next/server";
import { ollamaChatStream } from "@/lib/ollama";
import { AGENTS, AgentId, buildContext } from "@/lib/agents";
import { AcademiaData, Assignment } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ChatPayload {
  agentId: AgentId;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  context?: { data: AcademiaData; assignments: Assignment[] };
  /** Override of the default Ollama URL/model. */
  baseUrl?: string;
  model?: string;
}

export async function POST(req: NextRequest) {
  let payload: ChatPayload;
  try {
    payload = (await req.json()) as ChatPayload;
  } catch {
    return new Response("invalid JSON", { status: 400 });
  }

  const agent = AGENTS[payload.agentId];
  if (!agent) return new Response("unknown agent", { status: 400 });

  const systemMessages: Array<{ role: "system"; content: string }> = [
    { role: "system", content: agent.systemPrompt },
  ];

  if (agent.injectContext && payload.context) {
    systemMessages.push({
      role: "system",
      content: buildContext(payload.context.data, payload.context.assignments),
    });
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const encoder = new TextEncoder();
      try {
        for await (const chunk of ollamaChatStream({
          baseUrl: payload.baseUrl,
          model: payload.model ?? "llama3.2",
          messages: [...systemMessages, ...payload.messages],
        })) {
          controller.enqueue(encoder.encode(chunk));
        }
        controller.close();
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "ollama request failed";
        controller.enqueue(encoder.encode(`\n\n⚠️ ${msg}`));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
      "X-Accel-Buffering": "no",
    },
  });
}
