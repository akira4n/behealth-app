"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Calendar,
  CalendarRange,
  Check,
  Copy,
  Download,
  Share2,
  Sparkles,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { TactileButton } from "@/components/ui/tactile-button";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import {
  RecapCard,
  type RecapCardTheme,
  type RecapPeriod,
  type WeeklyPillarBreakdown,
  type WeeklyRecapSummary,
} from "@/components/dashboard/recap/recap-card";
import { cn, PILLAR_LABELS } from "@/lib/utils";
import type { PillarCategory } from "@/lib/types/dashboard";

const CARD_BASE_WIDTH = 360;
const CARD_BASE_HEIGHT = 640;

const CARD_THEMES: readonly {
  key: RecapCardTheme;
  label: string;
  swatchClass: string;
}[] = [
  { key: "mint", label: "Mint Fresh", swatchClass: "swatch-mint" },
  { key: "lavender", label: "Lavender", swatchClass: "swatch-lavender" },
  { key: "midnight", label: "Midnight", swatchClass: "swatch-midnight" },
  { key: "sunrise", label: "Sunrise", swatchClass: "swatch-sunrise" },
];

function shortDateFromFull(fullDateLabel: string): string {
  const parts = fullDateLabel.split(", ");
  return parts.length === 2 ? parts[1] : fullDateLabel;
}

export function RecapView() {
  const { user, theme, streakDays, stats, calendarDays } = useDashboard();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [previewScale, setPreviewScale] = useState<number>(1);

  // 7 hari terakhir untuk pilihan Harian dan ringkasan Mingguan
  const last7Days = useMemo(() => calendarDays.slice(-7), [calendarDays]);
  const todayIso = last7Days[last7Days.length - 1]?.dateIso ?? "";

  const [period, setPeriod] = useState<RecapPeriod>("daily");
  const [selectedDateIso, setSelectedDateIso] = useState<string>(todayIso);
  const [cardTheme, setCardTheme] = useState<RecapCardTheme>(
    theme === "lavender" ? "lavender" : "mint"
  );
  const [hasGenerated, setHasGenerated] = useState<boolean>(false);
  const [generatedKey, setGeneratedKey] = useState<number>(0);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [copiedCaption, setCopiedCaption] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const selectedDailyRecord = useMemo(() => {
    return (
      last7Days.find((day) => day.dateIso === selectedDateIso) ??
      last7Days[last7Days.length - 1]
    );
  }, [last7Days, selectedDateIso]);

  const weeklySummary = useMemo<WeeklyRecapSummary>(() => {
    const pillarCounts: Record<PillarCategory, number> = {
      digital: 0,
      body: 0,
      fuel: 0,
      soul: 0,
    };

    const breakdown: WeeklyPillarBreakdown = {
      digital: { eyeDetoxMinutes: 0, focusWorkMinutes: 0 },
      body: { totalReps: 0, totalMinutes: 0 },
      fuel: { waterLiters: 0, totalMeals: 0 },
      soul: { bukuPages: 0, kitabSuciPages: 0, artikelPages: 0 },
    };

    let totalTasks = 0;
    let activeDays = 0;

    for (const day of last7Days) {
      if (day.completedTasks.length > 0) {
        activeDays += 1;
      }
      totalTasks += day.completedTasks.length;

      for (const task of day.completedTasks) {
        pillarCounts[task.category] += 1;
        const lowerTitle = task.title.toLowerCase();
        const lowerMeta = task.meta.toLowerCase();
        const firstNumMatch = lowerMeta.match(/\d+/);
        const firstNum = firstNumMatch
          ? Number.parseInt(firstNumMatch[0], 10)
          : 0;

        if (task.category === "digital") {
          const mins = lowerMeta.includes("jam") ? firstNum * 60 : firstNum;
          if (
            lowerTitle.includes("detox") ||
            lowerTitle.includes("istirahat")
          ) {
            breakdown.digital.eyeDetoxMinutes += mins;
          } else {
            breakdown.digital.focusWorkMinutes += mins;
          }
        } else if (task.category === "body") {
          if (lowerMeta.includes("rep")) {
            breakdown.body.totalReps += firstNum;
          } else {
            breakdown.body.totalMinutes += firstNum;
          }
        } else if (task.category === "fuel") {
          if (lowerTitle.includes("minum") || lowerMeta.includes("gelas")) {
            breakdown.fuel.waterLiters += firstNum * 0.25;
          } else {
            breakdown.fuel.totalMeals += firstNum;
          }
        } else if (task.category === "soul") {
          const pageMatch = lowerMeta.match(/(\d+)\s*halaman/);
          const pages = pageMatch
            ? Number.parseInt(pageMatch[1], 10)
            : firstNum;
          if (lowerMeta.includes("kitab suci")) {
            breakdown.soul.kitabSuciPages += pages;
          } else if (lowerMeta.includes("artikel")) {
            breakdown.soul.artikelPages += pages;
          } else {
            breakdown.soul.bukuPages += pages;
          }
        }
      }
    }

    const firstDay = last7Days[0];
    const lastDay = last7Days[last7Days.length - 1];
    const rangeLabel =
      firstDay && lastDay
        ? `${shortDateFromFull(firstDay.fullDateLabel).replace(/\s\d{4}$/, "")} – ${shortDateFromFull(lastDay.fullDateLabel)}`
        : "7 Hari Terakhir";

    return {
      rangeLabel,
      totalTasks,
      activeDays,
      days: last7Days.map((day) => ({
        dateIso: day.dateIso,
        weekdayShort: day.weekdayShort,
        dayNumber: day.dayNumber,
        count: day.completedTasks.length,
        isToday: day.isToday,
      })),
      pillarCounts,
      breakdown,
    };
  }, [last7Days]);

  const shareCaption = useMemo(() => {
    if (period === "daily" && selectedDailyRecord) {
      const listText =
        selectedDailyRecord.completedTasks.length > 0
          ? selectedDailyRecord.completedTasks
              .slice(0, 5)
              .map(
                (item) =>
                  `✅ ${item.title} (${PILLAR_LABELS[item.category]} • ${item.meta})`
              )
              .join("\n")
          : "✨ Memulai langkah sehat baru hari ini!";

      return `🌿 BeHealth Recap Harian — ${selectedDailyRecord.fullDateLabel}\n🔥 Streak ${streakDays} Hari • ${selectedDailyRecord.completedTasks.length} Aktivitas Selesai\n\n${listText}\n\n#BeHealthRecap #RitmeSehat`;
    }

    const { digital, body, fuel, soul } = weeklySummary.breakdown;
    const litersText = Number(fuel.waterLiters.toFixed(2)).toLocaleString(
      "id-ID"
    );

    return `🌿 BeHealth Recap Mingguan (${weeklySummary.rangeLabel})\n🔥 Streak ${streakDays} Hari • ${weeklySummary.totalTasks} Pencapaian (${weeklySummary.activeDays}/7 Hari Aktif)\n\n• Digital: Istirahat mata ${digital.eyeDetoxMinutes} mnt • Fokus kerja ${digital.focusWorkMinutes} mnt\n• Body: ${body.totalReps} rep • ${body.totalMinutes} mnt\n• Fuel: Minum ${litersText} L • Makan ${fuel.totalMeals} kali\n• Soul: Buku ${soul.bukuPages} hal • Kitab Suci ${soul.kitabSuciPages} hal • Artikel ${soul.artikelPages} hal\n\n#BeHealthRecap #RitmeSehat`;
  }, [period, selectedDailyRecord, streakDays, weeklySummary]);

  const fileName =
    period === "daily"
      ? `behealth-recap-harian-${selectedDailyRecord?.dateIso ?? "hari-ini"}.png`
      : `behealth-recap-mingguan-${todayIso || "7-hari"}.png`;

  function handleGenerateCard() {
    setHasGenerated(true);
    setGeneratedKey((prev) => prev + 1);
    setStatusNotice(
      period === "daily"
        ? `Kartu Recap Harian (${shortDateFromFull(selectedDailyRecord?.fullDateLabel ?? "")}) berhasil di-generate dan siap dibagikan!`
        : `Kartu Recap Mingguan (${weeklySummary.rangeLabel}) berhasil di-generate dan siap dibagikan!`
    );
  }

  async function renderCardBlob(): Promise<Blob | null> {
    if (!cardRef.current) return null;
    const { toBlob } = await import("html-to-image");
    // Yield agar state tombol "Memproses..." langsung ter-render sebelum capture
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    );
    return toBlob(cardRef.current, {
      width: CARD_BASE_WIDTH,
      height: CARD_BASE_HEIGHT,
      pixelRatio: 3, // 360×3 = 1080, 640×3 = 1920 (exact 9:16 HD)
      skipAutoScale: true,
      style: {
        animation: "none",
        boxShadow: "none",
        borderRadius: "0px",
      },
    });
  }

  function triggerDownload(blob: Blob) {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = fileName;
    link.href = objectUrl;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }

  async function copyCaptionQuiet(): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(shareCaption);
      setCopiedCaption(true);
      window.setTimeout(() => setCopiedCaption(false), 2200);
      return true;
    } catch {
      return false;
    }
  }

  async function handleDownloadPng() {
    setIsExporting(true);
    try {
      const blob = await renderCardBlob();
      if (!blob) return;
      triggerDownload(blob);
      setStatusNotice(`Gambar PNG berhasil diunduh (${fileName}).`);
    } catch {
      setStatusNotice(
        "Gagal mengekspor gambar PNG. Coba tekan Generate ulang lalu unduh kembali."
      );
    } finally {
      setIsExporting(false);
    }
  }

  async function handleNativeShare() {
    setIsExporting(true);
    try {
      const blob = await renderCardBlob();
      if (!blob) return;

      const file = new File([blob], fileName, { type: "image/png" });

      if (
        typeof navigator !== "undefined" &&
        "share" in navigator &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: "BeHealth Recap",
          text: shareCaption,
          files: [file],
        });
        setStatusNotice("Kartu BeHealth Recap berhasil dibagikan!");
        return;
      }

      // Fallback desktop: unduh PNG + salin caption
      triggerDownload(blob);
      const copied = await copyCaptionQuiet();
      setStatusNotice(
        copied
          ? "Kartu PNG diunduh & caption disalin! Siap dibagikan ke media sosial pilihanmu."
          : "Kartu PNG diunduh! Kamu bisa langsung mengunggahnya ke media sosial pilihanmu."
      );
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setStatusNotice(null);
      } else {
        setStatusNotice("Tidak bisa membuka menu share otomatis. Coba Unduh PNG.");
      }
    } finally {
      setIsExporting(false);
    }
  }

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const updateScale = () => {
      const availableWidth = Math.max(0, stageEl.clientWidth - 20);
      const nextScale = Math.min(
        1,
        Math.max(0.55, availableWidth / CARD_BASE_WIDTH)
      );
      setPreviewScale((prev) =>
        Math.abs(prev - nextScale) < 0.005 ? prev : nextScale
      );
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(stageEl);

    return () => observer.disconnect();
  }, []);

  if (!selectedDailyRecord) return null;

  return (
    <div className="recap-studio-grid">
      {/* Kolom Kiri: Pengaturan Generate & Aksi Bagikan */}
      <div className="space-y-5">
        <GlassCard className="space-y-5">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-strong">
              Buat Kartu Pencapaian
            </h3>
            <p className="mt-1 text-sm font-semibold text-slate-muted">
              Pilih periode harian atau mingguan, atur warna kartu Story
              (9:16), lalu generate untuk dibagikan.
            </p>
          </div>

          {/* 1. Periode: Harian vs Mingguan */}
          <div className="space-y-2">
            <span className="recap-control-label">Periode Pencapaian</span>
            <div
              className="recap-segment-grid"
              role="radiogroup"
              aria-label="Pilih periode recap"
            >
              <button
                type="button"
                role="radio"
                aria-checked={period === "daily"}
                onClick={() => {
                  setPeriod("daily");
                  setStatusNotice(null);
                }}
                className={cn(
                  "recap-segment-btn",
                  period === "daily" && "active"
                )}
              >
                <Calendar className="h-4 w-4" />
                <span>Harian</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={period === "weekly"}
                onClick={() => {
                  setPeriod("weekly");
                  setStatusNotice(null);
                }}
                className={cn(
                  "recap-segment-btn",
                  period === "weekly" && "active"
                )}
              >
                <CalendarRange className="h-4 w-4" />
                <span>Mingguan (7 Hari)</span>
              </button>
            </div>
          </div>

          {/* Pilih Tanggal (saat mode Harian) */}
          {period === "daily" ? (
            <div className="space-y-2">
              <span className="recap-control-label">
                Pilih Tanggal (7 Hari Terakhir)
              </span>
              <div className="recap-date-pills">
                {[...last7Days].reverse().map((day) => {
                  const active = day.dateIso === selectedDailyRecord.dateIso;
                  return (
                    <button
                      key={day.dateIso}
                      type="button"
                      onClick={() => {
                        setSelectedDateIso(day.dateIso);
                        setStatusNotice(null);
                      }}
                      className={cn("recap-date-pill", active && "active")}
                    >
                      <span>{day.isToday ? "Hari Ini" : day.weekdayShort}</span>
                      <strong>{day.dayNumber}</strong>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* 2. Tema Visual Kartu */}
          <div className="space-y-2">
            <span className="recap-control-label">Tema Warna Kartu</span>
            <div className="recap-theme-grid">
              {CARD_THEMES.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setCardTheme(item.key)}
                  className={cn(
                    "recap-theme-btn",
                    cardTheme === item.key && "active"
                  )}
                >
                  <span
                    className={cn("recap-theme-swatch", item.swatchClass)}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tombol Generate Kartu */}
          <div className="pt-1">
            <TactileButton
              onClick={handleGenerateCard}
              className="w-full py-2.5"
            >
              <Sparkles className="h-4 w-4" />
              <span>Generate Kartu Recap</span>
            </TactileButton>
          </div>

          {statusNotice ? (
            <p className="rounded-xl bg-emerald-tint px-3.5 py-2.5 text-xs font-extrabold text-emerald-ink">
              {statusNotice}
            </p>
          ) : null}
        </GlassCard>

        {/* Panel Bagikan ke Media Sosial */}
        <GlassCard className="space-y-4">
          <div>
            <h4 className="font-display text-base font-bold text-slate-strong">
              Unduh &amp; Bagikan
            </h4>
            <p className="mt-0.5 text-xs font-semibold text-slate-muted">
              Simpan gambar PNG HD (1080×1920) atau bagikan langsung lewat menu
              berbagi perangkatmu.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <TactileButton
              onClick={handleDownloadPng}
              disabled={!hasGenerated || isExporting}
              className="w-full py-2.5 text-xs"
            >
              <Download className="h-4 w-4" />
              <span>{isExporting ? "Memproses..." : "Unduh Gambar PNG"}</span>
            </TactileButton>

            <TactileButton
              variant="outline"
              onClick={handleNativeShare}
              disabled={!hasGenerated || isExporting}
              className="w-full py-2.5 text-xs"
            >
              <Share2 className="h-4 w-4" />
              <span>Bagikan Sekarang</span>
            </TactileButton>
          </div>

          <button
            type="button"
            onClick={async () => {
              const ok = await copyCaptionQuiet();
              setStatusNotice(
                ok
                  ? "Teks caption recap berhasil disalin ke clipboard!"
                  : "Gagal menyalin otomatis — izin clipboard dibatasi browser."
              );
            }}
            className="recap-copy-btn"
          >
            {copiedCaption ? (
              <>
                <Check className="h-4 w-4" />
                <span>Caption Tersalin!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Salin Teks Caption Recap</span>
              </>
            )}
          </button>
        </GlassCard>
      </div>

      {/* Kolom Kanan: Panggung Pratinjau Kartu */}
      <GlassCard className="recap-stage-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wide text-slate-muted">
            Pratinjau Kartu
          </span>
          <span className="recap-stage-badge">Story 9:16 • 1080×1920px</span>
        </div>

        <div ref={stageRef} className="recap-stage-canvas">
          {!hasGenerated ? (
            <div className="recap-placeholder-stage">
              <span className="recap-placeholder-icon" aria-hidden="true">
                <Sparkles className="h-6 w-6" />
              </span>
              <strong>Pratinjau Belum Di-generate</strong>
              <p>
                Pilih periode &amp; tema warna kartu di sebelah kiri, lalu
                tekan <strong>Generate Kartu Recap</strong> untuk merender
                kartu Story (9:16).
              </p>
              <TactileButton
                type="button"
                onClick={handleGenerateCard}
                className="mt-1 px-4 py-2 text-xs"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Generate Sekarang</span>
              </TactileButton>
            </div>
          ) : (
            <div
              className="recap-scale-frame"
              style={{
                width: `${Math.round(CARD_BASE_WIDTH * previewScale)}px`,
                height: `${Math.round(CARD_BASE_HEIGHT * previewScale)}px`,
              }}
            >
              <div
                className="recap-scale-inner"
                style={{
                  transform: `scale(${previewScale})`,
                }}
              >
                <RecapCard
                  ref={cardRef}
                  period={period}
                  cardTheme={cardTheme}
                  userName={user.name}
                  motto={user.motto}
                  gender={user.gender}
                  streakDays={streakDays}
                  isStreakSafe={stats.isStreakSafe}
                  dailyRecord={selectedDailyRecord}
                  weeklySummary={weeklySummary}
                  animatePulseKey={generatedKey}
                />
              </div>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
