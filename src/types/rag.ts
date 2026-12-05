export type ClassificationLevel =
  | "CONFIDENTIAL / PDPA-PROTECTED"
  | "RESTRICTED / BOT-REGULATED";

export interface DocumentChunk {
  readonly id: string;
  readonly documentTitle: string;
  readonly section: string;
  readonly pageNumber: string;
  readonly classificationLevel: ClassificationLevel;
  readonly keywords: readonly string[];
  readonly content: string;
}

export interface Citation {
  readonly chunkId: string;
  readonly documentTitle: string;
  readonly section: string;
  readonly pageNumber: string;
  readonly classificationLevel: ClassificationLevel;
  readonly similarityScore: number;
  readonly excerpt: string;
}

export type ConfidenceTier = "HIGH" | "MEDIUM" | "GUARDRAIL_BLOCKED";

export interface ConfidenceMetrics {
  readonly score: number;
  readonly tier: ConfidenceTier;
  readonly label: string;
}

export type RetrievalMode = "VECTOR_EMBEDDING" | "HYBRID_LEXICAL_FALLBACK";

export interface TelemetryData {
  readonly inferenceTimeMs: number;
  readonly tokensPerSecond: number;
  readonly promptTokens: number;
  readonly completionTokens: number;
  readonly chunksMatched: number;
  readonly retrievalMode: RetrievalMode;
  readonly modelName: string;
  readonly embedModelName: string;
  readonly zeroRetentionVerified: boolean;
}

export interface ChatMessage {
  readonly id: string;
  readonly role: "user" | "assistant";
  readonly content: string;
  readonly timestamp: string;
  readonly confidence?: ConfidenceMetrics;
  readonly citations?: readonly Citation[];
  readonly telemetry?: TelemetryData;
  readonly guardrailTriggered?: boolean;
  readonly isError?: boolean;
}

export interface DatasetSummary {
  readonly title: string;
  readonly sourceDocument: string;
  readonly totalChunks: number;
  readonly classification: ClassificationLevel;
  readonly locked: boolean;
  readonly chunks: readonly DocumentChunk[];
}

export type EndpointConnectionStatus = "ONLINE" | "MODEL_MISSING" | "OFFLINE";

export interface EndpointHealth {
  readonly status: EndpointConnectionStatus;
  readonly ollamaReachable: boolean;
  readonly chatModelAvailable: boolean;
  readonly embedModelAvailable: boolean;
  readonly activeChatModel: string;
  readonly activeEmbedModel: string;
  readonly privacyMode: string;
  readonly endpointLabel: string;
  readonly setupHints: readonly string[];
  readonly datasetSummary: DatasetSummary;
}

export interface ChatApiResponse {
  readonly answer: string;
  readonly confidence: ConfidenceMetrics;
  readonly citations: readonly Citation[];
  readonly telemetry: TelemetryData;
  readonly guardrailTriggered: boolean;
}

export interface StarterPrompt {
  readonly id: string;
  readonly title: string;
  readonly prompt: string;
  readonly badge: string;
  readonly isGuardrailTest: boolean;
}

export interface ArchitectureComparisonPoint {
  readonly aspect: string;
  readonly publicCloud: string;
  readonly privateRag: string;
}

export interface ArchitectureFlowStep {
  readonly stepNumber: string;
  readonly title: string;
  readonly description: string;
}
