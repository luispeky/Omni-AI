"use client";

import { Sparkles, User } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";
import { Markdown } from "./Markdown";

export function MessageBubble({
  message,
  streaming,
}: {
  message: ChatMessage;
  streaming?: boolean;
}) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex w-full gap-3 animate-fade-up",
        isUser ? "justify-end" : "justify-start",
      )}
    >
      {!isUser && (
        <div className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-gradient-to-br from-brand to-brand-2 text-white shadow-lg shadow-brand/20">
          <Sparkles size={16} />
        </div>
      )}

      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-3 text-[15px]",
          isUser
            ? "rounded-br-sm bg-gradient-to-br from-brand to-brand-2 text-white shadow-lg shadow-brand/20"
            : "rounded-bl-sm border border-white/10 bg-white/[0.04] text-ink-100",
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
        ) : (
          <>
            <Markdown content={message.content} />
            {streaming && (
              <span className="ml-0.5 inline-block h-4 w-[2px] -translate-y-[1px] animate-blink bg-brand-2 align-middle" />
            )}
          </>
        )}
      </div>

      {isUser && (
        <div className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-lg border border-white/10 bg-white/5 text-ink-300">
          <User size={16} />
        </div>
      )}
    </div>
  );
}
