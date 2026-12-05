"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Bot,
  Cpu,
  FileCheck2,
  Loader2,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { STARTER_PROMPTS, UI_LABELS } from "@/constants";
import type { ChatMessage, ConfidenceMetrics } from "@/types/rag";

interface ChatWorkspaceProps {
  readonly messages: readonly ChatMessage[];
  readonly isSending: boolean;
  readonly onSendMessage: (prompt: string) => void;
  readonly onPurgeSession: () => void;
  readonly onSelectCitation: (chunkId: string) => void;
}

function ConfidenceBadge({
  confidence,
}: {
  readonly confidence: ConfidenceMetrics;
}) {
  const palette = (() => {
    if (confidence.tier === "HIGH") {
      return {
        badge: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
        bar: "bg-emerald-400",
        icon: <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />,
      };
    }
    if (confidence.tier === "MEDIUM") {
      return {
        badge: "border-cyan-500/40 bg-cyan-500/15 text-cyan-300",
        bar: "bg-cyan-400",
        icon: <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />,
      };
    }
    return {
      badge: "border-amber-500/40 bg-amber-500/15 text-amber-300",
      bar: "bg-amber-400",
      icon: <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />,
    };
  })();

  const clampedScore = Math.max(0, Math.min(100, confidence.score));

  return (
    <div className="mb-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${palette.badge}`}
        >
          {palette.icon}
          {confidence.label}
        </span>
        <span className="font-mono text-xs font-bold text-slate-200">
          Similarity: {clampedScore}%
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-500 ${palette.bar}`}
          style={{ width: `${clampedScore}%` }}
        />
      </div>
    </div>
  );
}

export function ChatWorkspace({
  messages,
  isSending,
  onSendMessage,
  onPurgeSession,
  onSelectCitation,
}: ChatWorkspaceProps) {
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isSending) return;
    setInputValue("");
    onSendMessage(trimmed);
  };

  return (
    <section className="flex flex-1 flex-col">
      {/* Top Action Bar inside Workspace */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
          <span>
            Client-Only Memory State ({messages.length} ข้อความ) — ไม่บันทึกลงฐานข้อมูล
          </span>
        </div>

        <button
          type="button"
          onClick={onPurgeSession}
          disabled={messages.length === 0 || isSending}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-950/30 px-3.5 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-900/40 hover:text-rose-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 className="h-4 w-4" />
          <span>{UI_LABELS.purgeSession}</span>
        </button>
      </div>

      {/* Main Chat Container */}
      <div className="flex flex-1 flex-col rounded-2xl border border-slate-800/90 bg-slate-900/60 shadow-xl">
        {/* Scrollable Message List or Empty State */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <Sparkles className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-white sm:text-xl">
                {UI_LABELS.emptyStateTitle}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
                {UI_LABELS.emptyStateSubtitle}
              </p>

              {/* 4 Pitch Starter Prompt Chips */}
              <div className="mt-6 grid w-full max-w-4xl grid-cols-1 gap-3 text-left sm:grid-cols-2">
                {STARTER_PROMPTS.map((starter) => (
                  <button
                    key={starter.id}
                    type="button"
                    disabled={isSending}
                    onClick={() => onSendMessage(starter.prompt)}
                    className={`group flex min-h-[44px] flex-col justify-between rounded-xl border p-4 text-left transition ${
                      starter.isGuardrailTest
                        ? "border-amber-500/40 bg-amber-950/20 hover:border-amber-400 hover:bg-amber-950/35"
                        : "border-slate-800 bg-slate-950/70 hover:border-emerald-500/50 hover:bg-slate-900"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                            starter.isGuardrailTest
                              ? "border border-amber-500/40 bg-amber-500/15 text-amber-300"
                              : "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          }`}
                        >
                          {starter.badge}
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-semibold text-white group-hover:text-emerald-300">
                        {starter.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                        {starter.prompt}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
                >
                  {!isUser && (
                    <div
                      className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                        msg.isError
                          ? "border-rose-500/40 bg-rose-500/10 text-rose-400"
                          : msg.guardrailTriggered
                            ? "border-amber-500/40 bg-amber-500/10 text-amber-400"
                            : "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                      }`}
                    >
                      {msg.isError ? (
                        <AlertTriangle className="h-5 w-5" />
                      ) : (
                        <Bot className="h-5 w-5" />
                      )}
                    </div>
                  )}

                  <div
                    className={`max-w-3xl rounded-2xl p-4 ${
                      isUser
                        ? "border border-emerald-500/30 bg-emerald-950/40 text-slate-100"
                        : msg.isError
                          ? "w-full border border-rose-500/40 bg-rose-950/25 text-rose-100"
                          : "w-full border border-slate-800 bg-slate-950/75 text-slate-100"
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-slate-400">
                        {isUser ? "INVESTOR / ANALYST" : "PRIVATE RAG ASSISTANT"}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">
                        {msg.timestamp}
                      </span>
                    </div>

                    {!isUser && msg.confidence && (
                      <ConfidenceBadge confidence={msg.confidence} />
                    )}

                    <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-100 sm:text-[15px]">
                      {msg.content}
                    </div>

                    {/* Clickable Source Citation Pills */}
                    {!isUser && msg.citations && msg.citations.length > 0 && (
                      <div className="mt-4 border-t border-slate-800/80 pt-3">
                        <p className="mb-2 text-xs font-semibold text-slate-400">
                          {UI_LABELS.citationsHeading}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {msg.citations.map((citation) => (
                            <button
                              key={citation.chunkId}
                              type="button"
                              onClick={() => onSelectCitation(citation.chunkId)}
                              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/40 px-3 py-1.5 text-left text-xs text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-900/50"
                            >
                              <FileCheck2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                              <span className="font-mono font-semibold">
                                {citation.chunkId}
                              </span>
                              <span className="text-slate-300">
                                • {citation.pageNumber}
                              </span>
                              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                                {Math.round(citation.similarityScore * 100)}%
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Execution Telemetry Footer */}
                    {!isUser && msg.telemetry && (
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-800/60 pt-2.5 font-mono text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {UI_LABELS.telemetryZeroRetention}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                          {msg.telemetry.modelName}
                        </span>
                        <span>Latency: {msg.telemetry.inferenceTimeMs} ms</span>
                        {msg.telemetry.tokensPerSecond > 0 && (
                          <span>{msg.telemetry.tokensPerSecond} tok/s</span>
                        )}
                        <span>
                          Chunks: {msg.telemetry.chunksMatched} ({msg.telemetry.retrievalMode})
                        </span>
                      </div>
                    )}
                  </div>

                  {isUser && (
                    <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-300">
                      <User className="h-5 w-5" />
                    </div>
                  )}
                </div>
              );
            })
          )}

          {isSending && (
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/75 px-4 py-3 text-sm text-slate-300">
                กำลังสืบค้นเอกสารความลับภายในและประมวลผลผ่าน Local Endpoint...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-800 bg-slate-950/80 p-3 sm:p-4"
        >
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <label htmlFor="rag-prompt-input" className="sr-only">
              {UI_LABELS.inputPlaceholder}
            </label>
            <input
              id="rag-prompt-input"
              type="text"
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              placeholder={UI_LABELS.inputPlaceholder}
              disabled={isSending}
              maxLength={2000}
              className="min-h-[48px] w-full flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-base text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isSending || inputValue.trim().length === 0}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{UI_LABELS.sendingButton}</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>{UI_LABELS.sendButton}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
