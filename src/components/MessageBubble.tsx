import type { ChatMessage } from "@/types/chat";
import React from "react";

type Props = {
  message: ChatMessage;
};

export default function MessageBubble({ message }: Props) {
  const isUser = message.role === "user";
  const isAssistant = message.role === "assistant";

  return (
    <div
      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm border ${
        isUser
          ? "self-end bg-foreground text-background border-transparent"
          : isAssistant
          ? "self-start bg-white/80 dark:bg-white/5 backdrop-blur text-foreground border-black/10 dark:border-white/10"
          : "self-center bg-yellow-100 text-yellow-900 border-yellow-300"
      }`}
      role="listitem"
      aria-live={isAssistant ? "polite" : undefined}
    >
      <p className="whitespace-pre-wrap break-words">{message.content}</p>
      <span className="block mt-1 text-xs opacity-70">
        {new Date(message.timestamp).toLocaleTimeString()}
      </span>
    </div>
  );
}

