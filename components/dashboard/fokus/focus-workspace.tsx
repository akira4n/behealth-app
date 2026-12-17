"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Timer,
  X,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { TactileButton } from "@/components/ui/tactile-button";
import { MascotAvatar } from "@/components/dashboard/mascot-avatar";
import { FocusHistoryTable } from "@/components/dashboard/fokus/focus-history-table";
import { FocusKanbanBoard } from "@/components/dashboard/fokus/focus-kanban-board";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { cn, DIGITAL_PRESETS } from "@/lib/utils";
import type { DigitalPresetKey } from "@/lib/types/dashboard";

const DURATION_PRESETS: readonly { minutes: number; label: string }[] = [
  { minutes: 15, label: "15 mnt" },
  { minutes: 20, label: "20 mnt" },
  { minutes: 25, label: "25 mnt" },
  { minutes: 45, label: "45 mnt" },
  { minutes: 60, label: "1 jam" },
];

const PRESET_MINUTE_SET = new Set(DURATION_PRESETS.map((item) => item.minutes));

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatDurationLabel(minutes: number): string {
  if (minutes === 60) return "1 Jam";
  return `${minutes} mnt`;
}

function formatCompletedMeta(mode: DigitalPresetKey, minutes: number): string {
  const dur = minutes === 60 ? "1 Jam" : `${minutes}m`;
  return mode === "eye_detox" ? `${dur} Detox Layar` : `${dur} Sesi Fokus`;
}

export function FocusWorkspace() {
  const { gender, tasks, completeDigitalSession } = useDashboard();

  const [selectedMode, setSelectedMode] =
    useState<DigitalPresetKey>("focus_work");

  const [durationMinutes, setDurationMinutes] = useState<number>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [timerOverlayOpen, setTimerOverlayOpen] = useState<boolean>(false);

  const [editingDuration, setEditingDuration] = useState<boolean>(false);
  const [customMinutesInput, setCustomMinutesInput] = useState<string>("25");
  const [customError, setCustomError] = useState<string | null>(null);

  const [tabGuard, setTabGuard] = useState<boolean>(true);
  const [tabSwitchCount, setTabSwitchCount] = useState<number>(0);

  // Menandai sesi yang benar-benar dimulai user agar hanya selesai timer hingga 00:00 yang tercatat
  const hasActiveRunRef = useRef<boolean>(false);

  const isEffectivelyRunning = isRunning && secondsLeft > 0;
  const totalSeconds = durationMinutes * 60;
  const elapsedPct =
    totalSeconds === 0
      ? 0
      : Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100);
  const arcOffset = Math.max(0, Math.min(100, 100 - elapsedPct));

  // Tutup overlay otomatis bila Next.js 16 <Activity> menyembunyikan rute
  useLayoutEffect(() => {
    return () => {
      hasActiveRunRef.current = false;
      setTimerOverlayOpen(false);
      setIsRunning(false);
    };
  }, []);

  // Kunci scroll halaman dan dukung Escape saat pop-up fokus terbuka
  useEffect(() => {
    if (!timerOverlayOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        hasActiveRunRef.current = false;
        setIsRunning(false);
        setTimerOverlayOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [timerOverlayOpen]);

  useEffect(() => {
    if (!isEffectivelyRunning) return;

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isEffectivelyRunning]);

  // Catat sesi selesai otomatis HANYA ketika timer yang benar-benar berjalan menyentuh 00:00
  useEffect(() => {
    if (secondsLeft === 0 && hasActiveRunRef.current) {
      hasActiveRunRef.current = false;
      completeDigitalSession(
        selectedMode,
        formatCompletedMeta(selectedMode, durationMinutes)
      );
    }
  }, [secondsLeft, selectedMode, durationMinutes, completeDigitalSession]);

  useEffect(() => {
    if (
      !tabGuard ||
      !isEffectivelyRunning ||
      selectedMode !== "focus_work"
    ) {
      return;
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        setTabSwitchCount((prev) => prev + 1);
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [tabGuard, isEffectivelyRunning, selectedMode]);

  const handleSelectMode = useCallback((mode: DigitalPresetKey) => {
    hasActiveRunRef.current = false;
    setSelectedMode(mode);
    setIsRunning(false);
    setTabSwitchCount(0);
  }, []);

  const handleSelectDuration = useCallback((mins: number) => {
    hasActiveRunRef.current = false;
    setIsRunning(false);
    setDurationMinutes(mins);
    setSecondsLeft(mins * 60);
    setCustomMinutesInput(String(mins));
    setEditingDuration(false);
    setCustomError(null);
  }, []);

  function handleOpenCustomEdit() {
    setCustomMinutesInput(String(durationMinutes));
    setCustomError(null);
    setEditingDuration((prev) => !prev);
  }

  function handleApplyCustomDuration(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = Number.parseInt(customMinutesInput.trim(), 10);
    if (Number.isNaN(parsed) || parsed < 1 || parsed > 180) {
      setCustomError("Masukkan angka antara 1 sampai 180 menit.");
      return;
    }

    hasActiveRunRef.current = false;
    setIsRunning(false);
    setDurationMinutes(parsed);
    setSecondsLeft(parsed * 60);
    setEditingDuration(false);
    setCustomError(null);
  }

  function handleStartSession() {
    if (secondsLeft === 0) {
      setSecondsLeft(durationMinutes * 60);
    }
    hasActiveRunRef.current = true;
    setIsRunning(true);
    setTimerOverlayOpen(true);
  }

  function handleCloseOverlay() {
    hasActiveRunRef.current = false;
    setIsRunning(false);
    setTimerOverlayOpen(false);
  }

  const digitalTaskMap = new Map<
    DigitalPresetKey,
    { completed: boolean; meta: string }
  >();
  for (const task of tasks) {
    if (
      task.category === "digital" &&
      task.completed &&
      (task.presetKey === "eye_detox" || task.presetKey === "focus_work")
    ) {
      digitalTaskMap.set(task.presetKey, {
        completed: true,
        meta: task.meta,
      });
    }
  }

  const isDigitalPillarDone =
    Boolean(digitalTaskMap.get("eye_detox")?.completed) ||
    Boolean(digitalTaskMap.get("focus_work")?.completed);
  const isCustomDuration = !PRESET_MINUTE_SET.has(durationMinutes);
  const isSessionFinished = secondsLeft === 0;
  const isEyeDetox = selectedMode === "eye_detox";

  const selectedModeTitle = isEyeDetox
    ? "Istirahat Mata / Detox"
    : "Fokus Kerja";

  const timerStatusLabel = isSessionFinished
    ? "Sesi Selesai ✓"
    : isEffectivelyRunning
      ? isEyeDetox
        ? "Sedang Detox"
        : "Sedang Fokus"
      : isEyeDetox
        ? "Istirahat / Detox"
        : "Fokus Kerja";

  return (
    <div className="focus-workspace space-y-5" data-focus-mode={selectedMode}>
      {/* Bar Pilih Kategori Ringkas (2 Tombol) */}
      <GlassCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="pillar-kicker pillar-kicker-digital">
              Pilar Digital
            </span>
            <h3 className="mt-1 font-display text-lg font-bold text-slate-strong">
              Pilih Kategori Sesi
            </h3>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-strong/15 bg-white px-3 py-2 text-xs font-extrabold text-slate-strong transition-colors hover:bg-dash-canvas"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Beranda</span>
          </Link>
        </div>

        <div
          className="focus-mode-bar"
          role="radiogroup"
          aria-label="Pilih kategori sesi digital"
        >
          {DIGITAL_PRESETS.map((preset) => {
            const isSelected = selectedMode === preset.key;
            const isDone = Boolean(digitalTaskMap.get(preset.key)?.completed);
            const isEye = preset.key === "eye_detox";

            return (
              <button
                key={preset.key}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleSelectMode(preset.key)}
                className={cn(
                  "focus-mode-btn",
                  isEye ? "mode-eye" : "mode-work",
                  isSelected && "is-selected"
                )}
              >
                <span className="focus-mode-icon" aria-hidden="true">
                  {isEye ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <Timer className="h-4 w-4" />
                  )}
                </span>
                <span className="focus-mode-copy">
                  <span className="focus-mode-head">
                    <span className="focus-mode-label">{preset.title}</span>
                    {isDone ? (
                      <span
                        className="focus-mode-done"
                        title="Sudah selesai hari ini"
                      >
                        <Check className="h-3 w-3" strokeWidth={3} />
                        <span>Selesai</span>
                      </span>
                    ) : null}
                  </span>
                  <span className="focus-mode-desc">{preset.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Timer + Pilihan Waktu (15, 20, 25, 45 mnt, 1 jam + Edit) + Guard */}
      <GlassCard className="fokus-grid">
        <div className="flex flex-col items-center gap-4">
          <span className="focus-active-pill">
            {isEyeDetox ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <Timer className="h-3.5 w-3.5" />
            )}
            <span>{selectedModeTitle}</span>
          </span>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {DURATION_PRESETS.map((preset) => (
              <button
                key={preset.minutes}
                type="button"
                onClick={() => handleSelectDuration(preset.minutes)}
                className={cn(
                  "duration-chip",
                  durationMinutes === preset.minutes &&
                    !editingDuration &&
                    "active"
                )}
              >
                {preset.label}
              </button>
            ))}

            <button
              type="button"
              onClick={handleOpenCustomEdit}
              className={cn(
                "duration-chip duration-edit-chip",
                (editingDuration || isCustomDuration) && "active"
              )}
              aria-expanded={editingDuration}
            >
              <Pencil className="h-3 w-3" />
              <span>
                {isCustomDuration
                  ? formatDurationLabel(durationMinutes)
                  : "Edit"}
              </span>
            </button>
          </div>

          {editingDuration ? (
            <form
              onSubmit={handleApplyCustomDuration}
              className="custom-duration-form"
              noValidate
            >
              <div className="flex flex-wrap items-center justify-center gap-2">
                <input
                  id="focus-custom-minutes"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={180}
                  step={1}
                  value={customMinutesInput}
                  onChange={(event) => {
                    setCustomMinutesInput(event.target.value);
                    if (customError) setCustomError(null);
                  }}
                  aria-label="Durasi kustom dalam menit"
                  autoFocus
                  className="custom-duration-input"
                />
                <span className="text-xs font-extrabold text-slate-muted">
                  menit
                </span>
                <TactileButton type="submit" className="px-3.5 py-1.5 text-xs">
                  Terapkan
                </TactileButton>
                <button
                  type="button"
                  onClick={() => {
                    setEditingDuration(false);
                    setCustomError(null);
                  }}
                  className="rounded-xl border border-slate-strong/15 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-muted transition-colors hover:bg-dash-canvas"
                >
                  Batal
                </button>
              </div>
              {customError ? (
                <p className="mt-1.5 text-center text-xs font-bold text-amber-ink">
                  {customError}
                </p>
              ) : null}
            </form>
          ) : null}

          <div className="timer-stage">
            <div className="timer-ring-wrap">
              <svg
                className="timer-svg"
                viewBox="0 0 150 150"
                aria-hidden="true"
              >
                <circle className="timer-track" cx="75" cy="75" r="66" />
                <circle
                  className="timer-arc"
                  cx="75"
                  cy="75"
                  r="66"
                  pathLength={100}
                  style={{ strokeDashoffset: arcOffset }}
                />
              </svg>
              <div className="timer-readout">
                <strong>{formatTimer(secondsLeft)}</strong>
                <span>{timerStatusLabel}</span>
              </div>
            </div>

            <MascotAvatar gender={gender} className="focus-mascot-mini" />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <TactileButton onClick={handleStartSession}>
              <Play className="h-4 w-4" />
              <span>
                {selectedMode === "eye_detox" ? "Mulai Detox" : "Mulai Fokus"}
              </span>
            </TactileButton>

            <TactileButton
              variant="outline"
              onClick={() => {
                hasActiveRunRef.current = false;
                setIsRunning(false);
                setSecondsLeft(durationMinutes * 60);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset</span>
            </TactileButton>
          </div>
        </div>

        <div className="focus-toggles">
          {!isEyeDetox ? (
            <button
              type="button"
              role="switch"
              aria-checked={tabGuard}
              className="toggle-pill-row"
              onClick={() => setTabGuard((prev) => !prev)}
            >
              <div className="toggle-label-group">
                <span
                  className={cn("live-pulse-dot", !tabGuard && "is-paused")}
                />
                <span>
                  Tab Guard Aktif
                  {tabSwitchCount > 0 ? ` (${tabSwitchCount}× pindah)` : ""}
                </span>
              </div>
              <span
                className={cn("switch-toggle", tabGuard && "is-on")}
                aria-hidden="true"
              />
            </button>
          ) : (
            <div className="focus-detox-note" role="status">
              <Eye className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Mode istirahat aktif — jauhkan pandangan dari layar dan berkedip
                perlahan selama sesi berlangsung.
              </span>
            </div>
          )}

          {/* Info Pencatatan Otomatis (Read-Only) */}
          <div
            className={cn(
              "focus-pillar-status",
              isDigitalPillarDone && "is-done"
            )}
            role="status"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isDigitalPillarDone
                ? "Pilar Digital tuntas — sesi timer hari ini sudah otomatis tercatat."
                : "Otomatis tercatat selesai saat timer salah satu sesi berakhir."}
            </span>
          </div>
        </div>
      </GlassCard>

      <FocusKanbanBoard />

      <FocusHistoryTable />

      {/* Pop-up Timer Fokus Layar Penuh (berlaku untuk Istirahat/Detox & Fokus Kerja) */}
      {timerOverlayOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              className="focus-overlay-backdrop"
              role="dialog"
              aria-modal="true"
              aria-label={`Timer ${selectedModeTitle}`}
            >
              <div
                className={cn(
                  "focus-overlay-card",
                  isEyeDetox ? "mode-eye" : "mode-work"
                )}
                data-focus-mode={selectedMode}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={cn(
                      "focus-overlay-pill",
                      selectedMode === "eye_detox" ? "mode-eye" : "mode-work"
                    )}
                  >
                    {selectedMode === "eye_detox" ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <Timer className="h-4 w-4" />
                    )}
                    <span>{selectedModeTitle}</span>
                  </span>

                  <button
                    type="button"
                    onClick={handleCloseOverlay}
                    aria-label="Tutup mode fokus"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-muted transition-colors hover:bg-dash-canvas hover:text-slate-strong"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="focus-overlay-stage">
                  <div className="focus-overlay-ring">
                    <svg
                      className="timer-svg"
                      viewBox="0 0 150 150"
                      aria-hidden="true"
                    >
                      <circle className="timer-track" cx="75" cy="75" r="66" />
                      <circle
                        className={cn(
                          "timer-arc",
                          selectedMode === "eye_detox" && "is-eye-arc"
                        )}
                        cx="75"
                        cy="75"
                        r="66"
                        pathLength={100}
                        style={{ strokeDashoffset: arcOffset }}
                      />
                    </svg>
                    <div className="focus-overlay-readout">
                      <strong>{formatTimer(secondsLeft)}</strong>
                      <span>
                        {isSessionFinished
                          ? "Selesai ✓"
                          : isEffectivelyRunning
                            ? isEyeDetox
                              ? "Istirahatkan Matamu"
                              : "Tetap Fokus"
                            : "Dijeda"}
                      </span>
                    </div>
                  </div>

                  <MascotAvatar
                    gender={gender}
                    className="focus-overlay-mascot"
                  />
                </div>

                {isSessionFinished ? (
                  <div className="focus-overlay-complete-banner">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>
                      Sesi {selectedModeTitle} (
                      {formatDurationLabel(durationMinutes)}) selesai &amp;
                      otomatis tercatat!
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1 text-center">
                    <p className="text-xs font-bold text-slate-muted">
                      {isEyeDetox
                        ? "Alihkan pandangan dari layar dan rilekskan matamu sampai waktu selesai."
                        : "Singkirkan distraksi sejenak dan selesaikan satu target pada sesi ini."}
                      {!isEyeDetox && tabGuard && tabSwitchCount > 0
                        ? ` • Tab berpindah ${tabSwitchCount}×`
                        : ""}
                    </p>
                    <p className="text-[11px] font-extrabold text-slate-muted/80">
                      Sesi ini otomatis tercatat selesai saat timer berakhir.
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  {isSessionFinished ? (
                    <TactileButton onClick={handleCloseOverlay}>
                      <Check className="h-4 w-4" strokeWidth={2.8} />
                      <span>Selesai &amp; Tutup</span>
                    </TactileButton>
                  ) : (
                    <>
                      <TactileButton
                        onClick={() => setIsRunning((prev) => !prev)}
                      >
                        {isEffectivelyRunning ? (
                          <>
                            <Pause className="h-4 w-4" />
                            <span>Jeda</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4" />
                            <span>Lanjutkan</span>
                          </>
                        )}
                      </TactileButton>

                      <TactileButton
                        variant="outline"
                        onClick={() => {
                          hasActiveRunRef.current = false;
                          setIsRunning(false);
                          setSecondsLeft(durationMinutes * 60);
                        }}
                      >
                        <RotateCcw className="h-4 w-4" />
                        <span>Reset</span>
                      </TactileButton>

                      <button
                        type="button"
                        onClick={handleCloseOverlay}
                        className="rounded-xl border border-slate-strong/15 bg-white px-4 py-2 text-xs font-extrabold text-slate-muted transition-colors hover:bg-dash-canvas hover:text-slate-strong"
                      >
                        Keluar
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
