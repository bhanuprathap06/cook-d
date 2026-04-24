/**
 * Minimal typed Ollama client. Talks to a local Ollama daemon
 * (default http://localhost:11434).
 *
 * Docs: https://github.com/ollama/ollama/blob/main/docs/api.md
 */

export interface OllamaMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface OllamaChatOptions {
  baseUrl?: string;
  model: string;
  messages: OllamaMessage[];
  temperature?: number;
  /** Server-side streaming returns NDJSON; we re-emit content chunks. */
  stream?: boolean;
  signal?: AbortSignal;
}

interface OllamaChatChunk {
  model: string;
  created_at: string;
  message?: { role: string; content: string };
  done: boolean;
  done_reason?: string;
}

export const DEFAULT_OLLAMA_URL = "http://localhost:11434";
export const DEFAULT_OLLAMA_MODEL = "llama3.2";

/** Translate low-level fetch failures into actionable messages. */
function explainNetworkError(err: unknown): Error {
  const msg = err instanceof Error ? err.message : String(err);
  // Common shapes: "fetch failed" with cause ECONNREFUSED, ENOTFOUND, etc.
  if (/ECONNREFUSED|fetch failed|ENOTFOUND|EAI_AGAIN/i.test(msg)) {
    return new Error(
      "couldn't reach the ollama daemon. start it with `ollama serve` in your terminal.",
    );
  }
  if (/ENOENT|no such file/i.test(msg)) {
    return new Error(
      "ollama isn't installed at the expected path. install it from https://ollama.com.",
    );
  }
  return err instanceof Error ? err : new Error(msg);
}

/** Translate Ollama HTTP errors into actionable messages. */
function explainOllamaError(status: number, body: string, model: string): Error {
  if (status === 404 && /model.*not found/i.test(body)) {
    return new Error(
      `model "${model}" isn't installed. run \`ollama pull ${model}\` then try again.`,
    );
  }
  return new Error(`ollama returned ${status}: ${body.slice(0, 200)}`);
}

/** One-shot, returns the full assistant message text. */
export async function ollamaChat(opts: OllamaChatOptions): Promise<string> {
  const baseUrl = opts.baseUrl ?? DEFAULT_OLLAMA_URL;
  let res: Response;
  try {
    res = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: opts.model,
        messages: opts.messages,
        stream: false,
        options: { temperature: opts.temperature ?? 0.4 },
      }),
      signal: opts.signal,
    });
  } catch (err) {
    throw explainNetworkError(err);
  }
  if (!res.ok) {
    throw explainOllamaError(res.status, await res.text(), opts.model);
  }
  const data = (await res.json()) as OllamaChatChunk;
  return data.message?.content ?? "";
}

/**
 * Streaming chat. Yields text chunks as they arrive.
 * Throws if the daemon is unreachable or returns an error.
 */
export async function* ollamaChatStream(
  opts: OllamaChatOptions,
): AsyncGenerator<string, void, unknown> {
  const baseUrl = opts.baseUrl ?? DEFAULT_OLLAMA_URL;
  let res: Response;
  try {
    res = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: opts.model,
        messages: opts.messages,
        stream: true,
        options: { temperature: opts.temperature ?? 0.4 },
      }),
      signal: opts.signal,
    });
  } catch (err) {
    throw explainNetworkError(err);
  }
  if (!res.ok || !res.body) {
    const body = res.body ? await res.text() : "no body";
    throw explainOllamaError(res.status, body, opts.model);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        const chunk = JSON.parse(trimmed) as OllamaChatChunk & { error?: string };
        if (chunk.error) {
          throw explainOllamaError(200, chunk.error, opts.model);
        }
        if (chunk.message?.content) yield chunk.message.content;
        if (chunk.done) return;
      } catch (err) {
        // Re-throw structured Ollama errors; swallow JSON parse errors on partial lines.
        if (err instanceof Error && /ollama/i.test(err.message)) throw err;
      }
    }
  }
}

/** Quick health check — list installed models. Returns null on unreachable. */
export async function ollamaPing(
  baseUrl = DEFAULT_OLLAMA_URL,
): Promise<string[] | null> {
  try {
    const res = await fetch(`${baseUrl}/api/tags`, {
      method: "GET",
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { models?: { name: string }[] };
    return (data.models ?? []).map((m) => m.name);
  } catch {
    return null;
  }
}
