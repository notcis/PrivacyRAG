import { env } from "@/lib/env";
import type { EndpointHealth } from "@/types/rag";
import { PRIVACY_MODE_LABEL } from "@/constants";
import { SANDBOX_DATASET_META } from "@/data/sandbox-dataset";

interface OllamaTagsResponse {
  models?: Array<{
    name?: string;
    model?: string;
  }>;
}

interface OllamaEmbedResponse {
  embeddings?: number[][];
  embedding?: number[];
}

interface OllamaChatResponse {
  message?: {
    role?: string;
    content?: string;
  };
  prompt_eval_count?: number;
  eval_count?: number;
  eval_duration?: number;
}

export interface GroundedChatResult {
  readonly content: string;
  readonly promptTokens: number;
  readonly completionTokens: number;
  readonly tokensPerSecond: number;
}

export class OllamaUnavailableError extends Error {
  readonly code: "OFFLINE" | "MODEL_MISSING" | "TIMEOUT" | "INVALID_RESPONSE";
  readonly setupHint: string;

  constructor(
    message: string,
    code: "OFFLINE" | "MODEL_MISSING" | "TIMEOUT" | "INVALID_RESPONSE",
    setupHint: string,
  ) {
    super(message);
    this.name = "OllamaUnavailableError";
    this.code = code;
    this.setupHint = setupHint;
  }
}

function normalizeModelName(name: string): string {
  return name.trim().toLowerCase().replace(/:latest$/, "");
}

function isModelInstalled(
  installedNames: readonly string[],
  targetModel: string,
): boolean {
  const normalizedTarget = normalizeModelName(targetModel);
  return installedNames.some((installed) => {
    const normalizedInstalled = normalizeModelName(installed);
    return (
      normalizedInstalled === normalizedTarget ||
      installed.trim().toLowerCase() === targetModel.trim().toLowerCase()
    );
  });
}

export async function checkOllamaHealth(): Promise<EndpointHealth> {
  const baseUrl = env.OLLAMA_BASE_URL.replace(/\/+$/, "");
  const chatModel = env.OLLAMA_CHAT_MODEL;
  const embedModel = env.OLLAMA_EMBED_MODEL;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const response = await fetch(`${baseUrl}/api/tags`, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return {
        status: "OFFLINE",
        ollamaReachable: false,
        chatModelAvailable: false,
        embedModelAvailable: false,
        activeChatModel: chatModel,
        activeEmbedModel: embedModel,
        privacyMode: PRIVACY_MODE_LABEL,
        endpointLabel: `Private Endpoint Offline (${baseUrl})`,
        setupHints: [
          "ตรวจสอบว่าบริการ Ollama กำลังทำงานอยู่ (ollama serve)",
          `รันคำสั่ง: ollama pull ${chatModel}`,
          `รันคำสั่ง: ollama pull ${embedModel}`,
        ],
        datasetSummary: SANDBOX_DATASET_META,
      };
    }

    const data = (await response.json()) as OllamaTagsResponse;
    const installedNames = (data.models ?? [])
      .map((m) => m.name ?? m.model ?? "")
      .filter((n) => n.length > 0);

    const chatAvailable = isModelInstalled(installedNames, chatModel);
    const embedAvailable = isModelInstalled(installedNames, embedModel);

    const setupHints: string[] = [];
    if (!chatAvailable) {
      setupHints.push(`ollama pull ${chatModel}`);
    }
    if (!embedAvailable) {
      setupHints.push(
        `ollama pull ${embedModel} (หากยังไม่ติดตั้ง ระบบจะใช้ Hybrid Lexical Fallback อัตโนมัติ)`,
      );
    }

    const status = chatAvailable ? "ONLINE" : "MODEL_MISSING";
    const endpointLabel = chatAvailable
      ? `Private Endpoint Active: Ollama ${chatModel}`
      : `Model Missing: ${chatModel} (Ollama Connected)`;

    return {
      status,
      ollamaReachable: true,
      chatModelAvailable: chatAvailable,
      embedModelAvailable: embedAvailable,
      activeChatModel: chatModel,
      activeEmbedModel: embedModel,
      privacyMode: PRIVACY_MODE_LABEL,
      endpointLabel,
      setupHints,
      datasetSummary: SANDBOX_DATASET_META,
    };
  } catch {
    return {
      status: "OFFLINE",
      ollamaReachable: false,
      chatModelAvailable: false,
      embedModelAvailable: false,
      activeChatModel: chatModel,
      activeEmbedModel: embedModel,
      privacyMode: PRIVACY_MODE_LABEL,
      endpointLabel: `Private Endpoint Offline (${chatModel})`,
      setupHints: [
        "เปิดใช้งาน Ollama ในเครื่องก่อนเริ่ม Demo (ollama serve)",
        `ollama pull ${chatModel}`,
        `ollama pull ${embedModel}`,
      ],
      datasetSummary: SANDBOX_DATASET_META,
    };
  }
}

export async function generateEmbedding(text: string): Promise<number[] | null> {
  const baseUrl = env.OLLAMA_BASE_URL.replace(/\/+$/, "");

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(`${baseUrl}/api/embed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: env.OLLAMA_EMBED_MODEL,
        input: text,
      }),
      signal: controller.signal,
      cache: "no-store",
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as OllamaEmbedResponse;
    if (Array.isArray(data.embeddings) && Array.isArray(data.embeddings[0])) {
      return data.embeddings[0];
    }
    if (Array.isArray(data.embedding) && data.embedding.length > 0) {
      return data.embedding;
    }

    return null;
  } catch {
    return null;
  }
}

export async function generateGroundedChat(
  systemPrompt: string,
  userMessage: string,
): Promise<GroundedChatResult> {
  const baseUrl = env.OLLAMA_BASE_URL.replace(/\/+$/, "");
  const chatModel = env.OLLAMA_CHAT_MODEL;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 90000);

  try {
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: chatModel,
        stream: false,
        options: {
          temperature: 0.1,
          top_p: 0.9,
        },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
      }),
      signal: controller.signal,
      cache: "no-store",
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      if (response.status === 404) {
        throw new OllamaUnavailableError(
          `ไม่พบโมเดล ${chatModel} ในเครื่อง Local Ollama`,
          "MODEL_MISSING",
          `กรุณารันคำสั่ง: ollama pull ${chatModel}`,
        );
      }
      throw new OllamaUnavailableError(
        `Private Ollama Endpoint ตอบกลับผิดพลาด (HTTP ${response.status})`,
        "INVALID_RESPONSE",
        `ตรวจสอบสถานะโมเดลด้วยคำสั่ง: ollama list`,
      );
    }

    const data = (await response.json()) as OllamaChatResponse;
    const content = data.message?.content?.trim();

    if (!content) {
      throw new OllamaUnavailableError(
        "โมเดลไม่ส่งข้อความตอบกลับ กรุณาลองใหม่อีกครั้ง",
        "INVALID_RESPONSE",
        `ตรวจสอบการทำงานของโมเดล ${chatModel}`,
      );
    }

    const promptTokens = data.prompt_eval_count ?? 0;
    const completionTokens = data.eval_count ?? 0;
    const evalDurationNs = data.eval_duration ?? 0;
    const tokensPerSecond =
      evalDurationNs > 0 && completionTokens > 0
        ? Number((completionTokens / (evalDurationNs / 1e9)).toFixed(1))
        : 0;

    return {
      content,
      promptTokens,
      completionTokens,
      tokensPerSecond,
    };
  } catch (error: unknown) {
    clearTimeout(timeoutId);

    if (error instanceof OllamaUnavailableError) {
      throw error;
    }

    if (error instanceof Error && error.name === "AbortError") {
      throw new OllamaUnavailableError(
        "การประมวลผลโมเดลภายในเครื่องใช้เวลานานเกินกำหนด (Timeout)",
        "TIMEOUT",
        "ตรวจสอบทรัพยากร GPU/RAM หรือความพร้อมของ Ollama",
      );
    }

    throw new OllamaUnavailableError(
      "ไม่สามารถเชื่อมต่อ Local Ollama Endpoint ได้ในขณะนี้",
      "OFFLINE",
      `กรุณาเปิด Ollama แล้วรัน: ollama pull ${chatModel}`,
    );
  }
}
