"use client";

import { useCallback, useEffect, useState } from "react";
import { ChatWorkspace } from "@/components/ChatWorkspace";
import { PrivacyArchitectureModal } from "@/components/PrivacyArchitectureModal";
import { SandboxInspectorDrawer } from "@/components/SandboxInspectorDrawer";
import { TrustHeader } from "@/components/TrustHeader";
import type {
  ChatApiResponse,
  ChatMessage,
  EndpointHealth,
} from "@/types/rag";

function formatTimestamp(): string {
  return new Date().toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function HomePage() {
  const [health, setHealth] = useState<EndpointHealth | null>(null);
  const [isLoadingHealth, setIsLoadingHealth] = useState<boolean>(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [isArchitectureOpen, setIsArchitectureOpen] = useState<boolean>(false);
  const [isSandboxOpen, setIsSandboxOpen] = useState<boolean>(false);
  const [highlightedChunkId, setHighlightedChunkId] = useState<string | null>(
    null,
  );

  const fetchHealth = useCallback(async () => {
    setIsLoadingHealth(true);
    try {
      const response = await fetch("/api/status", { cache: "no-store" });
      if (response.ok) {
        const data = (await response.json()) as EndpointHealth;
        setHealth(data);
      }
    } catch {
      // Keep previous health state or offline fallback
    } finally {
      setIsLoadingHealth(false);
    }
  }, []);

  useEffect(() => {
    void fetchHealth();
  }, [fetchHealth]);

  const handleSendMessage = useCallback(
    async (prompt: string) => {
      if (isSending) return;

      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: prompt,
        timestamp: formatTimestamp(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsSending(true);

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: prompt }),
        });

        if (!response.ok) {
          const errPayload = (await response.json().catch(() => ({}))) as {
            error?: string;
            setupHint?: string;
          };
          const errorText = errPayload.setupHint
            ? `${errPayload.error ?? "ไม่สามารถเชื่อมต่อโมเดลได้"}\nคำแนะนำ: ${errPayload.setupHint}`
            : (errPayload.error ?? "เกิดข้อผิดพลาดในการประมวลผลคำขอ");

          const errorMessage: ChatMessage = {
            id: `err-${Date.now()}`,
            role: "assistant",
            content: errorText,
            timestamp: formatTimestamp(),
            isError: true,
          };
          setMessages((prev) => [...prev, errorMessage]);
          return;
        }

        const data = (await response.json()) as ChatApiResponse;
        const assistantMessage: ChatMessage = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: data.answer,
          timestamp: formatTimestamp(),
          confidence: data.confidence,
          citations: data.citations,
          telemetry: data.telemetry,
          guardrailTriggered: data.guardrailTriggered,
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } catch {
        const networkErrorMessage: ChatMessage = {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            "ไม่สามารถติดต่อ Backend API ได้ในขณะนี้ กรุณาตรวจสอบว่าเซิร์ฟเวอร์ทำงานอยู่",
          timestamp: formatTimestamp(),
          isError: true,
        };
        setMessages((prev) => [...prev, networkErrorMessage]);
      } finally {
        setIsSending(false);
      }
    },
    [isSending],
  );

  const handlePurgeSession = useCallback(() => {
    setMessages([]);
    setHighlightedChunkId(null);
  }, []);

  const handleSelectCitation = useCallback((chunkId: string) => {
    setHighlightedChunkId(chunkId);
    setIsSandboxOpen(true);
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-slate-950 pb-[env(safe-area-inset-bottom)]">
      <TrustHeader
        health={health}
        isLoadingHealth={isLoadingHealth}
        onRefreshHealth={() => void fetchHealth()}
        onOpenArchitectureModal={() => setIsArchitectureOpen(true)}
        onOpenSandboxDrawer={() => {
          setHighlightedChunkId(null);
          setIsSandboxOpen(true);
        }}
      />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-5 sm:px-6">
        <ChatWorkspace
          messages={messages}
          isSending={isSending}
          onSendMessage={(prompt) => void handleSendMessage(prompt)}
          onPurgeSession={handlePurgeSession}
          onSelectCitation={handleSelectCitation}
        />
      </main>

      <PrivacyArchitectureModal
        isOpen={isArchitectureOpen}
        onClose={() => setIsArchitectureOpen(false)}
      />

      <SandboxInspectorDrawer
        isOpen={isSandboxOpen}
        dataset={health?.datasetSummary ?? null}
        highlightedChunkId={highlightedChunkId}
        onClose={() => setIsSandboxOpen(false)}
      />
    </div>
  );
}
