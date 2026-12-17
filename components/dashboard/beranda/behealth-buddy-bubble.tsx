"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BarChart3, MessageCircle, RefreshCw, X } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { TactileButton } from "@/components/ui/tactile-button";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import type { AiCoachAction, AiCoachMood, PillarCategory } from "@/lib/types/dashboard";
import { cn, PILLAR_LABELS, PILLAR_LIST } from "@/lib/utils";

function BeHealthBuddyAvatar({ thinking }: { thinking: boolean }) {
  return (
    <div
      className={cn("buddy-logo-avatar", thinking && "is-thinking")}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" fill="none" className="h-10 w-10">
        <line
          x1="32"
          y1="2"
          x2="32"
          y2="8"
          stroke="var(--emerald)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="32" cy="3" r="3" fill="var(--amber)" />
        <rect
          x="6"
          y="8"
          width="52"
          height="52"
          rx="17"
          fill="var(--emerald)"
          stroke="var(--emerald-lip)"
          strokeWidth="2.5"
        />
        <circle cx="24" cy="18" r="2.8" fill="var(--white)" fillOpacity="0.9" />
        <circle cx="32" cy="18" r="2.8" fill="var(--white)" fillOpacity="0.9" />
        <circle cx="40" cy="18" r="2.8" fill="var(--amber)" />
        <rect x="14" y="25" width="36" height="24" rx="11" fill="var(--white)" />
        <circle cx="25" cy="35" r="3.2" fill="var(--slate)" />
        <circle cx="39" cy="35" r="3.2" fill="var(--slate)" />
        <circle cx="26" cy="33.8" r="1" fill="var(--white)" />
        <circle cx="40" cy="33.8" r="1" fill="var(--white)" />
        <circle
          cx="20"
          cy="39"
          r="2.5"
          fill="var(--cewek-rose)"
          fillOpacity="0.45"
        />
        <circle
          cx="44"
          cy="39"
          r="2.5"
          fill="var(--cewek-rose)"
          fillOpacity="0.45"
        />
        <path
          d="M27.5 40.5C29.5 43.2 34.5 43.2 36.5 40.5"
          stroke="var(--slate)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

const MOOD_CHIPS: ReadonlyArray<{ id: Exclude<AiCoachMood, "default">; label: string }> = [
  { id: "tired", label: "Lagi capek" },
  { id: "boost", label: "Butuh semangat" },
  { id: "gap", label: "Yang kurang apa?" },
];

const PILLAR_BAR_COLORS: Record<PillarCategory, string> = {
  digital: "var(--blue)",
  fuel: "var(--emerald)",
  body: "var(--amber)",
  soul: "var(--violet)",
};

function formatCoachUpdatedTime(iso: string): string | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const timeText = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(date);
  return `${timeText} WIB`;
}

export function BeHealthBuddyBubble() {
  const router = useRouter();
  const {
    aiCoach,
    aiCoachLoading,
    refreshAiCoach,
    calendarDays,
  } = useDashboard();

  const [collapsed, setCollapsed] = useState(false);
  const [activeMood, setActiveMood] = useState<AiCoachMood>("default");
  const [insightOpen, setInsightOpen] = useState(false);

  const remainingRefreshes = Math.max(
    0,
    aiCoach.maxRefreshes - aiCoach.refreshCount
  );
  const isQuotaExhausted = remainingRefreshes <= 0;
  const updatedTimeLabel = useMemo(
    () => formatCoachUpdatedTime(aiCoach.updatedAtIso),
    [aiCoach.updatedAtIso]
  );

  const pillar7dPercentages = useMemo(() => {
    const last7 = calendarDays.slice(-7);
    const totalDays = Math.max(1, last7.length);
    const counts: Record<PillarCategory, number> = {
      digital: 0,
      body: 0,
      fuel: 0,
      soul: 0,
    };

    for (const day of last7) {
      const seen = new Set<PillarCategory>();
      for (const item of day.completedTasks) {
        seen.add(item.category);
      }
      for (const p of seen) {
        counts[p] += 1;
      }
    }

    return PILLAR_LIST.map((pillar) => ({
      pillar,
      label: PILLAR_LABELS[pillar],
      percent: Math.round((counts[pillar] / totalDays) * 100),
      daysDone: counts[pillar],
    }));
  }, [calendarDays]);

  function handleQuickAction(action: AiCoachAction) {
    switch (action.id) {
      case "add_water":
        router.push("/dashboard/pemulihan/fuel");
        break;
      case "add_stretch":
        router.push("/dashboard/pemulihan/body");
        break;
      case "add_soul":
        router.push("/dashboard/pemulihan/soul");
        break;
      case "open_fokus":
        router.push("/dashboard/fokus");
        break;
      case "open_recap":
        router.push("/dashboard/recap");
        break;
    }
  }

  function handleMoodClick(mood: Exclude<AiCoachMood, "default">) {
    setActiveMood(mood);
    void refreshAiCoach(mood);
  }

  function handleRefreshClick() {
    setActiveMood("default");
    void refreshAiCoach("default");
  }

  if (collapsed) {
    return (
      <div>
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="buddy-chip-btn"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Buka Pesan Buddy</span>
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="buddy-bubble" aria-label="Saran BeHealth Buddy">
        <div className="buddy-bubble-head">
          <div className="flex items-center gap-2.5">
            <BeHealthBuddyAvatar thinking={aiCoachLoading} />
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="buddy-name-pill">BeHealth Buddy</span>
              <span
                className={cn(
                  "buddy-quota-text",
                  remainingRefreshes <= 1 && "is-low"
                )}
              >
                Sisa {remainingRefreshes}/{aiCoach.maxRefreshes}
                {updatedTimeLabel ? ` • ${updatedTimeLabel}` : ""}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setInsightOpen(true)}
              className="buddy-chip-btn"
              title="Lihat ringkasan 7 hari terakhir"
            >
              <BarChart3 className="h-3 w-3" aria-hidden="true" />
              <span>7 Hari</span>
            </button>
            <button
              type="button"
              onClick={handleRefreshClick}
              disabled={aiCoachLoading || isQuotaExhausted}
              className="buddy-chip-btn"
              title={
                isQuotaExhausted
                  ? "Kuota saran AI hari ini habis (reset besok)"
                  : "Segarkan saran"
              }
              aria-label="Segarkan saran BeHealth Buddy"
            >
              <RefreshCw
                className={cn("h-3 w-3", aiCoachLoading && "animate-spin")}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="buddy-chip-btn"
              title="Sembunyikan sementara"
              aria-label="Tutup pesan BeHealth Buddy"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>

        {aiCoachLoading ? (
          <div className="space-y-2 py-1" aria-live="polite">
            <p className="text-xs font-bold text-slate-muted">
              Buddy lagi cek progres 4 pilarmu sebentar...
            </p>
            <div className="buddy-shimmer h-3.5 w-11/12" />
            <div className="buddy-shimmer h-3.5 w-2/3" />
          </div>
        ) : (
          <p className="buddy-speech-text">{aiCoach.speech}</p>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-extrabold text-slate-muted">
            Tanya cepat:
          </span>
          {MOOD_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              disabled={aiCoachLoading || isQuotaExhausted}
              onClick={() => handleMoodClick(chip.id)}
              className={cn(
                "buddy-chip-btn",
                activeMood === chip.id && "is-active"
              )}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {aiCoach.actions.length > 0 ? (
          <div className="buddy-actions-row">
            {aiCoach.actions.map((action) => (
              <TactileButton
                key={action.id}
                variant={action.variant === "outline" ? "outline" : "primary"}
                onClick={() => handleQuickAction(action)}
                className={cn(
                  "px-3 py-1.5 text-xs",
                  action.variant === "blue" && "buddy-btn-blue",
                  action.variant === "amber" && "buddy-btn-amber"
                )}
              >
                {action.label}
              </TactileButton>
            ))}
          </div>
        ) : null}
      </div>

      <Modal
        open={insightOpen}
        onClose={() => setInsightOpen(false)}
        title="Keseimbangan 4 Pilarmu"
        description="Ringkasan konsistensi selama 7 hari terakhir."
      >
        <div className="space-y-4">
          <div className="holiday-info-note">
            <p>{aiCoach.burnoutSummary}</p>
          </div>

          <div className="space-y-3">
            {pillar7dPercentages.map((item) => (
              <div key={item.pillar}>
                <div className="mb-1 flex items-center justify-between text-xs font-extrabold text-slate-body">
                  <span>{item.label}</span>
                  <span>
                    {item.daysDone}/7 hari ({item.percent}%)
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-dash-canvas">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${item.percent}%`,
                      background: PILLAR_BAR_COLORS[item.pillar],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <TactileButton
            onClick={() => setInsightOpen(false)}
            className="w-full py-2.5 text-sm"
          >
            Oke, Mengerti!
          </TactileButton>
        </div>
      </Modal>
    </>
  );
}
