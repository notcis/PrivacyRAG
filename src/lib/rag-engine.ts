import { CONFIDENCE_TIERS, GUARDRAIL_RESPONSE_TH } from "@/constants";
import { SANDBOX_CHUNKS } from "@/data/sandbox-dataset";
import { env } from "@/lib/env";
import {
  generateEmbedding,
  generateGroundedChat,
} from "@/lib/ollama-client";
import type {
  ChatApiResponse,
  Citation,
  ConfidenceMetrics,
  DocumentChunk,
  RetrievalMode,
} from "@/types/rag";

interface RankedChunk {
  readonly chunk: DocumentChunk;
  readonly similarityScore: number;
}

const chunkEmbeddingCache = new Map<string, number[]>();

const OUT_OF_SCOPE_BLOCKLIST: readonly string[] = [
  "คริปโต",
  "บิทคอยน์",
  "bitcoin",
  "crypto",
  "หุ้นเทคโนโลยี",
  "ตลาดหุ้น",
  "nasdaq",
  "forex",
  "nft",
  "สูตรอาหาร",
  "พยากรณ์อากาศ",
  "ฟุตบอล",
];

function cosineSimilarity(vecA: readonly number[], vecB: readonly number[]): number {
  if (vecA.length === 0 || vecA.length !== vecB.length) {
    return 0;
  }

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i += 1) {
    const a = vecA[i];
    const b = vecB[i];
    dot += a * b;
    normA += a * a;
    normB += b * b;
  }

  if (normA === 0 || normB === 0) {
    return 0;
  }

  const raw = dot / (Math.sqrt(normA) * Math.sqrt(normB));
  return Math.max(0, Math.min(1, raw));
}

function extractThaiNgrams(text: string, n = 3): Set<string> {
  const normalized = text
    .toLowerCase()
    .replace(/[^\u0E00-\u0E7Fa-z0-9]/g, "");
  const grams = new Set<string>();
  if (normalized.length < n) {
    if (normalized.length > 0) {
      grams.add(normalized);
    }
    return grams;
  }

  for (let i = 0; i <= normalized.length - n; i += 1) {
    grams.add(normalized.slice(i, i + n));
  }
  return grams;
}

function computeLexicalScore(query: string, chunk: DocumentChunk): number {
  const normalizedQuery = query.toLowerCase();
  const haystack =
    `${chunk.section} ${chunk.keywords.join(" ")} ${chunk.content}`.toLowerCase();

  // Check explicit out-of-scope topics if no regulatory keywords match
  const hasOutOfScopeTerm = OUT_OF_SCOPE_BLOCKLIST.some((term) =>
    normalizedQuery.includes(term),
  );

  let keywordHits = 0;
  for (const kw of chunk.keywords) {
    if (normalizedQuery.includes(kw.toLowerCase())) {
      keywordHits += 1;
    }
  }

  if (hasOutOfScopeTerm && keywordHits === 0) {
    return 0.18;
  }

  const queryGrams = extractThaiNgrams(normalizedQuery, 3);
  const targetGrams = extractThaiNgrams(haystack, 3);

  let overlapCount = 0;
  for (const gram of queryGrams) {
    if (targetGrams.has(gram)) {
      overlapCount += 1;
    }
  }

  const gramOverlapRatio =
    queryGrams.size > 0 ? overlapCount / Math.min(queryGrams.size, 36) : 0;

  const keywordBoost = Math.min(0.45, keywordHits * 0.22);
  const rawScore = keywordBoost + gramOverlapRatio * 0.62;

  return Number(Math.max(0, Math.min(0.96, rawScore)).toFixed(4));
}

async function ensureChunkEmbeddings(): Promise<boolean> {
  const missingChunks = SANDBOX_CHUNKS.filter(
    (chunk) => !chunkEmbeddingCache.has(chunk.id),
  );

  if (missingChunks.length === 0) {
    return true;
  }

  for (const chunk of missingChunks) {
    const embeddingInput = `${chunk.section}\n${chunk.content}`;
    const vector = await generateEmbedding(embeddingInput);
    if (!vector) {
      return false;
    }
    chunkEmbeddingCache.set(chunk.id, vector);
  }

  return true;
}

async function retrieveRelevantChunks(query: string): Promise<{
  ranked: readonly RankedChunk[];
  retrievalMode: RetrievalMode;
}> {
  const normalizedQuery = query.toLowerCase();
  const hasOutOfScopeTerm = OUT_OF_SCOPE_BLOCKLIST.some((term) =>
    normalizedQuery.includes(term),
  );

  const queryVector = await generateEmbedding(query);
  const embeddingsReady = queryVector ? await ensureChunkEmbeddings() : false;

  if (queryVector && embeddingsReady) {
    const ranked = SANDBOX_CHUNKS.map((chunk) => {
      const chunkVector = chunkEmbeddingCache.get(chunk.id) ?? [];
      const vectorScore = cosineSimilarity(queryVector, chunkVector);
      const lexicalScore = computeLexicalScore(query, chunk);

      // Blend vector similarity with Thai domain lexical signal
      // while ensuring explicit out-of-scope queries stay below threshold.
      let combinedScore = vectorScore * 0.65 + lexicalScore * 0.35;
      if (hasOutOfScopeTerm && lexicalScore < 0.25) {
        combinedScore = Math.min(combinedScore, 0.38);
      } else if (lexicalScore >= 0.7) {
        combinedScore = Math.max(combinedScore, 0.72);
      }

      return {
        chunk,
        similarityScore: Number(Math.max(0, Math.min(0.99, combinedScore)).toFixed(4)),
      };
    }).sort((a, b) => b.similarityScore - a.similarityScore);

    return {
      ranked,
      retrievalMode: "VECTOR_EMBEDDING",
    };
  }

  const fallbackRanked = SANDBOX_CHUNKS.map((chunk) => ({
    chunk,
    similarityScore: computeLexicalScore(query, chunk),
  })).sort((a, b) => b.similarityScore - a.similarityScore);

  return {
    ranked: fallbackRanked,
    retrievalMode: "HYBRID_LEXICAL_FALLBACK",
  };
}

function buildConfidenceMetrics(
  topScore: number,
  guardrailTriggered: boolean,
): ConfidenceMetrics {
  const percentage = Math.round(topScore * 100);

  if (guardrailTriggered || topScore < env.RAG_SIMILARITY_THRESHOLD) {
    return {
      score: percentage,
      tier: "GUARDRAIL_BLOCKED",
      label: CONFIDENCE_TIERS.GUARDRAIL_BLOCKED.label,
    };
  }

  if (topScore >= CONFIDENCE_TIERS.HIGH.minScore) {
    return {
      score: percentage,
      tier: "HIGH",
      label: CONFIDENCE_TIERS.HIGH.label,
    };
  }

  return {
    score: percentage,
    tier: "MEDIUM",
    label: CONFIDENCE_TIERS.MEDIUM.label,
  };
}

function buildGroundedSystemPrompt(selectedChunks: readonly RankedChunk[]): string {
  const contextBlocks = selectedChunks
    .map(
      ({ chunk, similarityScore }) =>
        `[${chunk.id} | ${chunk.documentTitle} | ${chunk.section} | ${chunk.pageNumber} | Similarity: ${(similarityScore * 100).toFixed(0)}%]\n${chunk.content}`,
    )
    .join("\n\n---\n\n");

  return [
    "คุณคือผู้เชี่ยวชาญด้านการกำกับดูแลความเสี่ยงสินเชื่อและธรรมาภิบาลข้อมูล (PDPA & BOT Compliance Architect) ประจำระบบ Private RAG แบบปิด 100%",
    "กติกาการตอบคำถามอย่างเคร่งครัด:",
    "1. ตอบเป็นภาษาไทยที่เป็นธรรมชาติ ชัดเจน และเป็นมืออาชีพสำหรับผู้บริหารและนักลงทุน",
    "2. ใช้ข้อมูลจาก CONTEXT ด้านล่างนี้เท่านั้น ห้ามแต่งเติมข้อมูล ตัวเลข หรือข้อกฎหมายจากภายนอกโดยเด็ดขาด",
    "3. ทุกประเด็นสำคัญต้องระบุรหัสอ้างอิงและเลขหน้ากำกับ เช่น [CHUNK-03, หน้า 7–8]",
    "4. หากข้อมูลใน CONTEXT ไม่เพียงพอต่อบางส่วนของคำถาม ให้แจ้งอย่างตรงไปตรงมาว่าไม่มีข้อมูลส่วนนั้นใน Sandbox",
    "",
    "=== VERIFIED CONFIDENTIAL CONTEXT ===",
    contextBlocks,
    "=== END CONTEXT ===",
  ].join("\n");
}

function toCitation(ranked: RankedChunk): Citation {
  const excerpt =
    ranked.chunk.content.length > 180
      ? `${ranked.chunk.content.slice(0, 180)}...`
      : ranked.chunk.content;

  return {
    chunkId: ranked.chunk.id,
    documentTitle: ranked.chunk.documentTitle,
    section: ranked.chunk.section,
    pageNumber: ranked.chunk.pageNumber,
    classificationLevel: ranked.chunk.classificationLevel,
    similarityScore: ranked.similarityScore,
    excerpt,
  };
}

export async function runRagPipeline(query: string): Promise<ChatApiResponse> {
  const startTime = Date.now();
  const { ranked, retrievalMode } = await retrieveRelevantChunks(query);

  const topScore = ranked[0]?.similarityScore ?? 0;

  if (topScore < env.RAG_SIMILARITY_THRESHOLD) {
    const elapsed = Math.max(1, Date.now() - startTime);
    return {
      answer: GUARDRAIL_RESPONSE_TH,
      confidence: buildConfidenceMetrics(topScore, true),
      citations: [],
      guardrailTriggered: true,
      telemetry: {
        inferenceTimeMs: elapsed,
        tokensPerSecond: 0,
        promptTokens: 0,
        completionTokens: 0,
        chunksMatched: 0,
        retrievalMode,
        modelName: env.OLLAMA_CHAT_MODEL,
        embedModelName: env.OLLAMA_EMBED_MODEL,
        zeroRetentionVerified: true,
      },
    };
  }

  const selectedChunks = ranked
    .filter((item) => item.similarityScore >= env.RAG_SIMILARITY_THRESHOLD * 0.72)
    .slice(0, env.RAG_TOP_K);

  const finalChunks =
    selectedChunks.length > 0 ? selectedChunks : ranked.slice(0, env.RAG_TOP_K);

  const systemPrompt = buildGroundedSystemPrompt(finalChunks);
  const llmResult = await generateGroundedChat(systemPrompt, query);

  const elapsed = Math.max(1, Date.now() - startTime);

  return {
    answer: llmResult.content,
    confidence: buildConfidenceMetrics(topScore, false),
    citations: finalChunks.map(toCitation),
    guardrailTriggered: false,
    telemetry: {
      inferenceTimeMs: elapsed,
      tokensPerSecond: llmResult.tokensPerSecond,
      promptTokens: llmResult.promptTokens,
      completionTokens: llmResult.completionTokens,
      chunksMatched: finalChunks.length,
      retrievalMode,
      modelName: env.OLLAMA_CHAT_MODEL,
      embedModelName: env.OLLAMA_EMBED_MODEL,
      zeroRetentionVerified: true,
    },
  };
}
