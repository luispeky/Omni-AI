import { site } from "@/config/site";
import type { ChatMessage } from "@/lib/types";

// Streaming exige runtime Node (não Edge).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Motor local e gratuito (Ollama). Roda no seu PC, sem chave e sem internet.
const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";
const MODEL = process.env.OMNI_MODEL || "llama3.2";

export async function POST(req: Request) {
  let messages: ChatMessage[];
  try {
    const body = await req.json();
    messages = body.messages;
    if (!Array.isArray(messages) || messages.length === 0) {
      throw new Error("vazio");
    }
  } catch {
    return new Response(JSON.stringify({ error: "Requisição inválida." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Histórico no formato do Ollama, com a persona como mensagem de sistema.
  const apiMessages = [
    { role: "system", content: site.systemPrompt },
    ...messages.map((m) => ({ role: m.role, content: m.content })),
  ];

  let upstream: Response;
  try {
    upstream = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, messages: apiMessages, stream: true }),
    });
  } catch {
    return new Response(
      JSON.stringify({
        error:
          "Não consegui falar com o Ollama. Verifique se o app Ollama está aberto/rodando (porta 11434).",
      }),
      { status: 503, headers: { "Content-Type": "application/json" } },
    );
  }

  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => "");
    const hint = detail.includes("not found")
      ? ` Rode no terminal:  ollama pull ${MODEL}`
      : "";
    return new Response(
      JSON.stringify({
        error: `Ollama retornou erro (${upstream.status}).${hint}`,
      }),
      { status: 502, headers: { "Content-Type": "application/json" } },
    );
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = upstream.body.getReader();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          // O Ollama envia uma linha JSON (NDJSON) por chunk.
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            try {
              const json = JSON.parse(trimmed);
              const piece: string = json.message?.content ?? "";
              if (piece) controller.enqueue(encoder.encode(piece));
            } catch {
              /* linha parcial; ignora */
            }
          }
        }
        controller.close();
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Erro ao gerar resposta.";
        controller.enqueue(encoder.encode(`\n\n⚠️ ${message}`));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
