"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { useLanguage } from "@/components/context/LanguageContext";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export default function ChatWidget() {
  const { t, language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const suggestions = [
    t("chat.suggestion1"),
    t("chat.suggestion2"),
    t("chat.suggestion3"),
    t("chat.suggestion4"),
  ];

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, open]);

  useEffect(() => {
    if (open) textareaRef.current?.focus();
  }, [open]);

  async function sendMessage(value: string) {
    const trimmed = value.trim();
    if (!trimmed || streaming) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];
    setMessages([...nextMessages, { role: "assistant", content: "" }]);
    setInput("");
    setStreaming(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages, language }),
      });

      if (!response.ok || !response.body) {
        const detail = await response.text().catch(() => "");
        throw new Error(detail || "The assistant request failed.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let receivedText = "";

      while (true) {
        const { done, value: chunk } = await reader.read();
        if (done) break;
        receivedText += decoder.decode(chunk, { stream: true });
        setMessages((previous) => {
          const updated = [...previous];
          updated[updated.length - 1] = {
            role: "assistant",
            content: receivedText,
          };
          return updated;
        });
      }

      receivedText += decoder.decode();
      if (receivedText) {
        setMessages((previous) => {
          const updated = [...previous];
          updated[updated.length - 1] = {
            role: "assistant",
            content: receivedText,
          };
          return updated;
        });
      }
    } catch {
      setMessages((previous) => {
        const updated = [...previous];
        updated[updated.length - 1] = {
          role: "assistant",
          content: t("chat.error"),
        };
        return updated;
      });
    } finally {
      setStreaming(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-24 right-4 z-[200] flex h-[min(42rem,calc(100dvh-8rem))] w-[min(25rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-[1.6rem] border border-[#dfe7dc] bg-[#fffdf8] shadow-[0_24px_90px_-24px_rgba(24,55,37,0.38)] sm:bottom-24 sm:right-6"
            role="dialog"
            aria-label={t("chat.title")}
            aria-modal="false"
          >
            <header className="flex items-center justify-between border-b border-[#e8ede5] bg-white px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#254633] text-white">
                  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5v-8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                    <path d="M8 8h8M8 11.5h5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#254633]">{t("chat.title")}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#7a887b]">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    {t("chat.online")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  disabled={streaming || messages.length === 0}
                  className="rounded-full px-2.5 py-2 text-xs font-medium text-[#748174] transition hover:bg-[#f1f5ee] hover:text-[#254633] disabled:opacity-40"
                  aria-label={t("chat.newChat")}
                  title={t("chat.newChat")}
                >
                  {t("chat.newChat")}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={t("chat.close")}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#718071] transition hover:bg-[#f1f5ee] hover:text-[#254633]"
                >
                  ×
                </button>
              </div>
            </header>

            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto bg-[#fafbf7] px-4 py-4">
              {messages.length === 0 && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#e5ebdf] bg-white p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#82917f]">{t("chat.eyebrow")}</p>
                    <h3 className="mt-2 text-lg font-semibold leading-snug text-[#254633]">{t("chat.welcome")}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#687568]">{t("chat.intro")}</p>
                  </div>
                  <div>
                    <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#879286]">{t("chat.tryAsking")}</p>
                    <div className="flex flex-col gap-2">
                      {suggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => void sendMessage(suggestion)}
                          className="rounded-xl border border-[#e2e9df] bg-white px-3.5 py-3 text-left text-xs leading-5 text-[#405b46] transition hover:border-[#a9bca4] hover:bg-[#f5f8f2]"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {messages.map((message, index) => (
                <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                  {message.role === "assistant" && (
                    <span className="mr-2 mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#e8efe4] text-[10px] font-bold text-[#31553b]">G</span>
                  )}
                  <div
                    className={`max-w-[86%] rounded-2xl px-3.5 py-3 text-[13px] leading-6 ${
                      message.role === "user"
                        ? "rounded-br-md bg-[#254633] text-white"
                        : "rounded-bl-md border border-[#e5eae1] bg-white text-[#39483b] shadow-[0_2px_8px_rgba(30,50,30,0.03)]"
                    }`}
                  >
                    {message.content ? (
                      message.role === "assistant" ? (
                        <div className="space-y-1 [&_a]:font-medium [&_a]:text-[#28613b] [&_a]:underline [&_li]:ml-4 [&_li]:list-disc [&_ol]:ml-4 [&_ol]:list-decimal [&_p]:mb-2 [&_p:last-child]:mb-0 [&_strong]:font-semibold [&_strong]:text-[#254633] [&_ul]:my-2">
                          <ReactMarkdown>{message.content}</ReactMarkdown>
                        </div>
                      ) : message.content
                    ) : (
                      <span className="inline-flex items-center gap-1.5 py-1" aria-label={t("chat.thinking")}>
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8b9b88] [animation-delay:-0.25s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8b9b88] [animation-delay:-0.1s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8b9b88]" />
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="border-t border-[#e7ece4] bg-white p-3">
              <div className="flex items-end gap-2 rounded-2xl border border-[#dfe7dc] bg-[#fafbf8] p-2 focus-within:border-[#9db39a] focus-within:ring-2 focus-within:ring-[#dce8d8]">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      void sendMessage(input);
                    }
                  }}
                  rows={1}
                  maxLength={2000}
                  placeholder={t("chat.placeholder")}
                  aria-label={t("chat.placeholder")}
                  className="max-h-28 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-[#2e4031] outline-none placeholder:text-[#9aa598]"
                />
                <button
                  type="submit"
                  disabled={streaming || !input.trim()}
                  aria-label={t("chat.send")}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#254633] text-white transition hover:bg-[#365c43] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
                    <path d="m5 12 14-7-4.5 14-2.7-5.2L5 12Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                    <path d="m11.8 13.8 3.5-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
              <p className="mt-2 text-center text-[10px] text-[#9aa397]">{t("chat.disclaimer")}</p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.35, type: "spring", stiffness: 260, damping: 20 }}
        onClick={() => setOpen((previous) => !previous)}
        aria-label={open ? t("chat.closeBtn") : t("chat.open")}
        aria-expanded={open}
        className="fixed bottom-5 right-4 z-[200] flex h-14 w-14 items-center justify-center rounded-2xl bg-[#254633] text-white shadow-[0_10px_30px_-8px_rgba(37,70,51,0.65)] transition hover:-translate-y-0.5 hover:bg-[#365c43] sm:bottom-6 sm:right-6"
      >
        {open ? (
          <span className="text-2xl leading-none">×</span>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
            <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5v-8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M8 8h8M8 11.5h5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        )}
      </motion.button>
    </>
  );
}
