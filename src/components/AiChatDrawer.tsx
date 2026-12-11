import React, { useEffect, useRef, useState } from "react";
import { MessageSquare, Send, Trash2, X } from "lucide-react";
import { AppView } from "../types/oope";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

interface AiChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentView: AppView;
}

const STARTER_QUESTIONS = [
  "Why do I still pay cash when I have health insurance?",
  "How can my parents save on daily diabetes and BP medicines?",
  "What is Ayushman Bharat PM-JAY and who qualifies?",
  "What stands out in the 100-patient hospital dataset?",
];

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Namaste! Ask me anything in plain language about hospital bills, health insurance deductions, Jan Aushadhi generic medicines, state schemes, or how to protect your family savings.",
};

function renderFormattedText(text: string) {
  const blocks = text.split(/\n{2,}/).filter((b) => b.trim().length > 0);
  return blocks.map((block, idx) => {
    const lines = block.split("\n").map((l) => l.trim());
    const isList = lines.every(
      (l) => l.startsWith("- ") || l.startsWith("* ") || /^\d+\.\s/.test(l)
    );
    if (isList) {
      return (
        <ul key={idx} className="mt-2 list-disc space-y-1 pl-4">
          {lines.map((line, lIdx) => (
            <li key={lIdx}>
              {line.replace(/^(-|\*|\d+\.)\s+/, "").replace(/\*\*/g, "")}
            </li>
          ))}
        </ul>
      );
    }
    return (
      <p key={idx} className={idx > 0 ? "mt-2" : undefined}>
        {block.replace(/\*\*/g, "")}
      </p>
    );
  });
}

export const AiChatDrawer: React.FC<AiChatDrawerProps> = ({
  isOpen,
  onClose,
  currentView,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const sendMessage = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setInput("");
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPage: currentView,
          messages: nextHistory
            .filter((m) => m.id !== "welcome")
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const rawErr =
          typeof data?.error === "string"
            ? data.error
            : `Request failed with status ${response.status}`;
        if (response.status === 400 || response.status === 403) {
          throw new Error(
            `${rawErr} Please verify your Gemini API key in Settings > Secrets.`
          );
        }
        if (response.status === 429) {
          throw new Error(
            "API rate limit reached. Please wait a moment or check your billing tier in Settings > Secrets."
          );
        }
        throw new Error(rawErr);
      }

      const replyText =
        typeof data?.reply === "string" && data.reply.trim()
          ? data.reply.trim()
          : "I could not generate an answer right now. Please try rephrasing your question.";

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          text: replyText,
        },
      ]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to reach the AI assistant right now."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleClear = () => {
    setMessages([INITIAL_MESSAGE]);
    setErrorMsg(null);
    inputRef.current?.focus();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-drawer-title"
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <MessageSquare className="h-5 w-5 shrink-0 text-[#1E3A8A]" />
            <div className="min-w-0">
              <h2
                id="chat-drawer-title"
                className="font-display text-base font-semibold text-slate-900 truncate"
              >
                Healthcare Cost Assistant
              </h2>
              <p className="text-xs text-slate-500 truncate">
                Plain-English help on bills, schemes &amp; savings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear conversation"
              title="Clear conversation"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close assistant"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Conversation Area */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 bg-[#F8F9FB]">
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-lg px-4 py-3 text-sm leading-relaxed ${
                    isUser
                      ? "bg-[#1E3A8A] text-white"
                      : "border border-slate-200 bg-white text-slate-800"
                  }`}
                >
                  {isUser ? msg.text : renderFormattedText(msg.text)}
                </div>
              </div>
            );
          })}

          {messages.length === 1 && !isLoading && (
            <div className="pt-2">
              <p className="text-xs font-medium text-slate-500">
                Try asking one of these:
              </p>
              <div className="mt-2 flex flex-col gap-2">
                {STARTER_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="rounded-md border border-slate-200 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-[#1E3A8A] hover:text-[#1E3A8A] cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
                Thinking...
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-[#DC2626]"
            >
              {errorMsg}
            </div>
          )}

          <div ref={listEndRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-200 bg-white p-4"
        >
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about bills, PM-JAY, generics..."
              aria-label="Ask a healthcare cost question"
              disabled={isLoading}
              className="h-11 flex-1 rounded-md border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none disabled:bg-slate-50"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-md bg-[#1E3A8A] px-4 text-sm font-medium text-white transition-colors hover:bg-[#172E6E] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
            >
              <Send className="h-4 w-4" />
              <span>Send</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
