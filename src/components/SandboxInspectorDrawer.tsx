"use client";

import { useEffect, useRef } from "react";
import { Database, FileText, Lock, Shield, X } from "lucide-react";
import { SANDBOX_LOCKED_LABEL, UI_LABELS } from "@/constants";
import type { DatasetSummary } from "@/types/rag";

interface SandboxInspectorDrawerProps {
  readonly isOpen: boolean;
  readonly dataset: DatasetSummary | null;
  readonly highlightedChunkId: string | null;
  readonly onClose: () => void;
}

export function SandboxInspectorDrawer({
  isOpen,
  dataset,
  highlightedChunkId,
  onClose,
}: SandboxInspectorDrawerProps) {
  const chunkRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && highlightedChunkId) {
      const targetEl = chunkRefs.current[highlightedChunkId];
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [isOpen, highlightedChunkId]);

  if (!isOpen || !dataset) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sandbox-drawer-title"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-2xl flex-col border-l border-slate-800 bg-slate-900 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="border-b border-slate-800 bg-slate-950/80 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
                <Database className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="sandbox-drawer-title"
                  className="text-base font-bold text-white sm:text-lg"
                >
                  Read-Only Knowledge Sandbox Inspector
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  {dataset.sourceDocument}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={UI_LABELS.closeLabel}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 transition hover:bg-slate-700 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-950/40 px-2.5 py-1 font-mono text-[11px] text-amber-300">
              <Lock className="h-3 w-3" />
              {SANDBOX_LOCKED_LABEL}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-950/40 px-2.5 py-1 font-mono text-[11px] text-emerald-300">
              <Shield className="h-3 w-3" />
              {dataset.classification}
            </span>
            <span className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 font-mono text-[11px] text-slate-300">
              {dataset.totalChunks} Verified Chunks
            </span>
          </div>
        </div>

        {/* Chunk List */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
          {dataset.chunks.map((chunk) => {
            const isHighlighted = highlightedChunkId === chunk.id;
            return (
              <div
                key={chunk.id}
                ref={(el) => {
                  chunkRefs.current[chunk.id] = el;
                }}
                className={`rounded-xl border p-4 transition-all ${
                  isHighlighted
                    ? "border-emerald-400 bg-emerald-950/40 ring-2 ring-emerald-500/40"
                    : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-300">
                      <FileText className="h-3.5 w-3.5" />
                      {chunk.id}
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                      {chunk.pageNumber}
                    </span>
                  </div>
                  <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                    {chunk.classificationLevel}
                  </span>
                </div>

                <h3 className="mt-2 text-sm font-semibold text-white">
                  {chunk.section}
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {chunk.documentTitle}
                </p>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-200 sm:text-sm">
                  {chunk.content}
                </p>
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
