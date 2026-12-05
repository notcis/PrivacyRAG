"use client";

import {
  Database,
  Lock,
  RefreshCw,
  Server,
  ShieldCheck,
  ShieldAlert,
  WifiOff,
  FileSearch,
  Layers,
} from "lucide-react";
import {
  APP_CONFIG,
  SANDBOX_LOCKED_LABEL,
  UI_LABELS,
} from "@/constants";
import type { EndpointHealth } from "@/types/rag";

interface TrustHeaderProps {
  readonly health: EndpointHealth | null;
  readonly isLoadingHealth: boolean;
  readonly onRefreshHealth: () => void;
  readonly onOpenArchitectureModal: () => void;
  readonly onOpenSandboxDrawer: () => void;
}

export function TrustHeader({
  health,
  isLoadingHealth,
  onRefreshHealth,
  onOpenArchitectureModal,
  onOpenSandboxDrawer,
}: TrustHeaderProps) {
  const status = health?.status ?? "OFFLINE";

  const statusBadgeConfig = (() => {
    if (isLoadingHealth && !health) {
      return {
        container:
          "border-slate-700 bg-slate-900/80 text-slate-300",
        dot: "bg-slate-400 animate-pulse",
        icon: <Server className="h-4 w-4 text-slate-400" />,
        text: "กำลังตรวจสอบ Private Endpoint...",
      };
    }

    if (status === "ONLINE") {
      return {
        container:
          "border-emerald-500/40 bg-emerald-950/50 text-emerald-200",
        dot: "bg-emerald-400 animate-pulse",
        icon: <ShieldCheck className="h-4 w-4 text-emerald-400" />,
        text: health?.endpointLabel ?? "Private Endpoint Active",
      };
    }

    if (status === "MODEL_MISSING") {
      return {
        container:
          "border-amber-500/40 bg-amber-950/50 text-amber-200",
        dot: "bg-amber-400",
        icon: <ShieldAlert className="h-4 w-4 text-amber-400" />,
        text: health?.endpointLabel ?? "Model Missing on Ollama",
      };
    }

    return {
      container:
        "border-rose-500/40 bg-rose-950/50 text-rose-200",
      dot: "bg-rose-400",
      icon: <WifiOff className="h-4 w-4 text-rose-400" />,
      text: health?.endpointLabel ?? "Private Endpoint Offline",
    };
  })();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: Brand & Trust Badges */}
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
                    {APP_CONFIG.name}
                  </h1>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-300">
                    {APP_CONFIG.securityBadges[0]}
                  </span>
                  <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-cyan-300">
                    {APP_CONFIG.securityBadges[1]}
                  </span>
                </div>
                <p className="text-xs text-slate-400 sm:text-sm">
                  {APP_CONFIG.thaiSubtitle}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Endpoint Status & Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className={`flex min-h-[44px] items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium ${statusBadgeConfig.container}`}
            >
              <span className={`h-2 w-2 rounded-full ${statusBadgeConfig.dot}`} />
              {statusBadgeConfig.icon}
              <span className="font-mono">{statusBadgeConfig.text}</span>
              <button
                type="button"
                onClick={onRefreshHealth}
                disabled={isLoadingHealth}
                title={UI_LABELS.refreshStatus}
                aria-label={UI_LABELS.refreshStatus}
                className="ml-1 inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-300 transition hover:bg-slate-800/70 hover:text-white disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isLoadingHealth ? "animate-spin" : ""}`}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenSandboxDrawer}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-emerald-500/50 hover:bg-slate-800 hover:text-white sm:text-sm"
            >
              <FileSearch className="h-4 w-4 text-emerald-400" />
              <span>{UI_LABELS.openSandboxDrawer}</span>
            </button>

            <button
              type="button"
              onClick={onOpenArchitectureModal}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-600/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-600/25 hover:text-emerald-200 sm:text-sm"
            >
              <Layers className="h-4 w-4" />
              <span>{UI_LABELS.openArchitectureModal}</span>
            </button>
          </div>
        </div>

        {/* Secondary Bar: Locked Sandbox + Setup Hint if Offline */}
        <div className="mt-2.5 flex flex-col gap-2 border-t border-slate-800/70 pt-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-slate-900/90 px-2.5 py-1 font-mono text-[11px] text-amber-300">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              {SANDBOX_LOCKED_LABEL}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
              <Database className="h-3.5 w-3.5 text-emerald-400" />
              {health?.datasetSummary.title ??
                "เกณฑ์ความเสี่ยงสินเชื่อและธรรมาภิบาลข้อมูล (ธปท. สนส. 12/2563)"}
            </span>
          </div>

          {health && health.setupHints.length > 0 && (
            <div className="rounded-md border border-amber-500/30 bg-amber-950/30 px-2.5 py-1 font-mono text-[11px] text-amber-200">
              Setup Hint: {health.setupHints[0]}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
