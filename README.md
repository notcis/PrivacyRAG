# Privacy-First RAG Demo (Basic MVP Package)

An investor-ready **Private RAG** prototype built with **Next.js (App Router)**, **TypeScript (strict mode)**, **Tailwind CSS**, and **Local Ollama** (`gemma4:e4b` + `embeddinggemma-2:570m`) proving **100% Data Sovereignty**, **Zero Third-Party Cloud Leakage**, **Verifiable Source Grounding**, and **Anti-Hallucination Guardrails** for Thai FinTech and PDPA-regulated organizations.

## Quick Start

1. **Pull the local Ollama models:**

```bash
ollama pull gemma4:e4b
ollama pull embeddinggemma-2:570m
```

2. **Install dependencies and configure environment:**

```bash
npm install
cp .env.example .env.local
```

3. **Run the development server:**

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## Key Features

- **Pre-loaded Confidential Sandbox (8 Verified Chunks):** Grounded in Thai Bank of Thailand (BOT) personal loan & risk governance regulations (`สนส. 12/2563`, Annexes 1–4, and Ministry of Finance notifications), with file upload strictly disabled for pitch accuracy.
- **Anti-Hallucination Guardrail:** Queries below `RAG_SIMILARITY_THRESHOLD` (`0.65`) bypass open-ended LLM generation and return a deterministic Thai out-of-scope guardrail response.
- **Hybrid Vector + Lexical Fallback:** Uses `embeddinggemma-2:570m` with in-memory caching and automatic deterministic Thai n-gram/keyword fallback if embeddings are unavailable.
- **Zero Data Retention:** Chat history lives strictly in client-side React state with a one-click **Purge Session** button.
- **Interactive Verification:** Clickable **Source Citations** open the **Sandbox Inspector Drawer** and auto-scroll to the exact highlighted chunk.
