"use client";

import { useEffect } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CloudOff,
  Lock,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  PRIVACY_ARCHITECTURE_COMPARISON,
  PRIVATE_RAG_FLOW_STEPS,
  UI_LABELS,
} from "@/constants";

interface PrivacyArchitectureModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export function PrivacyArchitectureModal({
  isOpen,
  onClose,
}: PrivacyArchitectureModalProps) {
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

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-arch-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-700/80 bg-slate-900 p-5 shadow-2xl sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="privacy-arch-title"
                className="text-lg font-bold text-white sm:text-xl"
              >
                Privacy Architecture: Public Cloud AI vs. 100% Isolated Private RAG
              </h2>
              <p className="text-xs text-slate-400 sm:text-sm">
                สถาปัตยกรรม Zero-Leakage เพื่อพิสูจน์อธิปไตยของข้อมูล (Data Sovereignty) สำหรับองค์กรที่อยู่ภายใต้ PDPA และ ธปท.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={UI_LABELS.closeLabel}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 text-slate-300 transition hover:bg-slate-700 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 4-Step Zero-Leakage Data Flow */}
        <div className="mt-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-300">
            <Lock className="h-4 w-4" />
            Zero-Leakage Private Data Flow (On-Premise / Local Endpoint)
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PRIVATE_RAG_FLOW_STEPS.map((step) => (
              <div
                key={step.stepNumber}
                className="rounded-xl border border-emerald-500/25 bg-slate-950/70 p-3.5"
              >
                <span className="font-mono text-xs font-bold text-emerald-400">
                  STEP {step.stepNumber}
                </span>
                <h4 className="mt-1 text-sm font-semibold text-white">
                  {step.title}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Side-by-Side Comparison */}
        <div className="mt-6 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-950/30 px-3.5 py-2 text-xs font-semibold text-rose-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              Public Cloud AI (OpenAI / External API)
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-950/30 px-3.5 py-2 text-xs font-semibold text-emerald-300">
              <CloudOff className="h-4 w-4 shrink-0" />
              100% Isolated Private RAG (System Architecture)
            </div>
          </div>

          {PRIVACY_ARCHITECTURE_COMPARISON.map((row) => (
            <div
              key={row.aspect}
              className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5"
            >
              <div className="mb-2 text-xs font-semibold text-slate-200">
                {row.aspect}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-rose-500/20 bg-rose-950/20 p-2.5 text-xs leading-relaxed text-rose-200/90">
                  {row.publicCloud}
                </div>
                <div className="flex items-start gap-2 rounded-lg border border-emerald-500/25 bg-emerald-950/25 p-2.5 text-xs leading-relaxed text-emerald-100">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{row.privateRag}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
