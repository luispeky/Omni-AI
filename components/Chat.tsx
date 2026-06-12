"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Sparkles, Square, Trash2 } from "lucide-react";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";
import { MessageBubble } from "./MessageBubble";

const newId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Rola para o fim sempre que o conteúdo muda.
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  // Auto-resize do textarea.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [input]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: newId(),
      role: "user",
      content: trimmed,
    };
    const assistantId = newId();

    const history = [...messages, userMsg];
    setMessages([
      ...history,
      { id: assistantId, role: "assistant", content: "" },
    ]);
    setInput("");
    setLoading(true);
    setStreamingId(assistantId);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map(({ role, content }) => ({ role, content })),
        }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Falha na resposta do servidor.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: acc } : m,
          ),
        );
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        // interrompido pelo usuário — mantém o texto parcial
      } else {
        const msg =
          err instanceof Error ? err.message : "Erro inesperado.";
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: `⚠️ ${msg}` }
              : m,
          ),
        );
      }
    } finally {
      setLoading(false);
      setStreamingId(null);
      abortRef.current = null;
    }
  }

  function stop() {
    abortRef.current?.abort();
  }

  function clearChat() {
    if (loading) return;
    setMessages([]);
  }

  const empty = messages.length === 0;

  return (
    <div className="mx-auto flex h-[100dvh] max-w-3xl flex-col px-4">
      {/* Cabeçalho */}
      <header className="flex items-center justify-between py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-brand-2 text-white shadow-lg shadow-brand/20">
            <Sparkles size={18} />
          </div>
          <div>
            <h1 className="text-base font-semibold leading-tight">
              {site.name}
            </h1>
            <p className="text-xs text-ink-400">{site.tagline}</p>
          </div>
        </div>
        {!empty && (
          <button
            onClick={clearChat}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-ink-300 transition hover:bg-white/5 hover:text-white disabled:opacity-40"
          >
            <Trash2 size={14} /> Limpar
          </button>
        )}
      </header>

      {/* Conversa */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-5 overflow-y-auto pb-4 pr-1"
      >
        {empty ? (
          <EmptyState onPick={send} />
        ) : (
          messages.map((m) => (
            <MessageBubble
              key={m.id}
              message={m}
              streaming={m.id === streamingId}
            />
          ))
        )}
      </div>

      {/* Caixa de envio */}
      <div className="pb-4 pt-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-2 shadow-xl backdrop-blur transition focus-within:border-brand/50"
        >
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={1}
            placeholder="Pergunte qualquer coisa…  (Enter envia, Shift+Enter quebra linha)"
            className="max-h-[200px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] text-ink-100 placeholder:text-ink-500 focus:outline-none"
          />
          {loading ? (
            <button
              type="button"
              onClick={stop}
              className="flex h-9 w-9 flex-none items-center justify-center rounded-xl border border-white/10 bg-white/5 text-ink-200 transition hover:text-white"
              aria-label="Parar"
            >
              <Square size={15} fill="currentColor" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-gradient-to-br from-brand to-brand-2 text-white shadow-lg shadow-brand/20 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Enviar"
            >
              <ArrowUp size={18} />
            </button>
          )}
        </form>
        <p className="mt-2 text-center text-[11px] text-ink-500">
          A {site.name} pode cometer erros. Confira informações importantes.
        </p>
      </div>
    </div>
  );
}

function EmptyState({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 py-10 text-center animate-fade-up">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand-2 text-white shadow-2xl shadow-brand/30">
        <Sparkles size={30} />
      </div>
      <div>
        <h2 className="text-2xl font-semibold">Como posso ajudar?</h2>
        <p className="mt-1 text-sm text-ink-400">
          Comece com uma sugestão ou escreva sua própria pergunta.
        </p>
      </div>
      <div className="grid w-full max-w-xl grid-cols-1 gap-2 sm:grid-cols-2">
        {site.suggestions.map((s) => (
          <button
            key={s}
            onClick={() => onPick(s)}
            className={cn(
              "rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left text-sm text-ink-200",
              "transition hover:border-brand/40 hover:bg-white/[0.06] hover:text-white",
            )}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
