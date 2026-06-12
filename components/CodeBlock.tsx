"use client";

import { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

/**
 * Substitui o <pre> padrão do markdown adicionando um botão de copiar.
 * O conteúdo já vem destacado pelo rehype-highlight; lemos o texto puro
 * direto do DOM via ref na hora de copiar.
 */
export function CodeBlock({ children }: { children?: React.ReactNode }) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const text = preRef.current?.innerText ?? "";
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard indisponível */
    }
  };

  return (
    <div className="group relative my-3">
      <button
        onClick={copy}
        className="absolute right-2 top-2 z-10 inline-flex items-center gap-1 rounded-md border border-white/10 bg-ink-900/80 px-2 py-1 text-xs text-ink-300 opacity-0 backdrop-blur transition hover:text-white group-hover:opacity-100"
        aria-label="Copiar código"
      >
        {copied ? (
          <>
            <Check size={13} /> Copiado
          </>
        ) : (
          <>
            <Copy size={13} /> Copiar
          </>
        )}
      </button>
      <pre
        ref={preRef}
        className="overflow-x-auto rounded-xl border border-white/10 bg-[#0d1117] p-4 text-[13px] leading-relaxed"
      >
        {children}
      </pre>
    </div>
  );
}
