"use client";

import { useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import {
  Calendar,
  CalendarRange,
  Camera,
  Check,
  Copy,
  Download,
  MessageCircle,
  Send,
  Share2,
  Smartphone,
  Sparkles,
  Square,
  Video,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { TactileButton } from "@/components/ui/tactile-button";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import {
  RecapCard,
  type RecapCardTheme,
  type RecapFormat,
  type RecapPeriod,
  type WeeklyRecapSummary,
} from "@/components/dashboard/recap/recap-card";
import { cn, PILLAR_LABELS } from "@/lib/utils";
import type { CompletedTaskLog, PillarCategory } from "@/lib/types/dashboard";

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

  // 7 hari terakhir untuk pilihan Harian dan ringkasan Mingguan
  const last7Days = useMemo(() => calendarDays.slice(-7), [calendarDays]);
  const todayIso = last7Days[last7Days.length - 1]?.dateIso ?? "";

  const [period, setPeriod] = useState<RecapPeriod>("daily");
  const [selectedDateIso, setSelectedDateIso] = useState<string>(todayIso);
  const [format, setFormat] = useState<RecapFormat>("story");
  const [cardTheme, setCardTheme] = useState<RecapCardTheme>(
    theme === "lavender" ? "lavender" : "mint"
  );
  const [generatedKey, setGeneratedKey] = useState<number>(1);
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

    const seenTitles = new Set<string>();
    const highlights: CompletedTaskLog[] = [];
    let totalTasks = 0;
    let activeDays = 0;

    for (const day of last7Days) {
      if (day.completedTasks.length > 0) {
        activeDays += 1;
      }
      totalTasks += day.completedTasks.length;
      for (const task of day.completedTasks) {
        pillarCounts[task.category] += 1;
        const dedupeKey = `${task.category}-${task.title}`;
        if (!seenTitles.has(dedupeKey)) {
          seenTitles.add(dedupeKey);
          highlights.push(task);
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
      highlights,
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

    return `🌿 BeHealth Recap Mingguan (${weeklySummary.rangeLabel})\n🔥 Streak ${streakDays} Hari • ${weeklySummary.totalTasks} Pencapaian (${weeklySummary.activeDays}/7 Hari Aktif)\n\n• Digital: ${weeklySummary.pillarCounts.digital} sesi\n• Body: ${weeklySummary.pillarCounts.body} aktivitas\n• Fuel: ${weeklySummary.pillarCounts.fuel} catatan\n• Soul: ${weeklySummary.pillarCounts.soul} bacaan\n\n#BeHealthRecap #RitmeSehat`;
  }, [period, selectedDailyRecord, streakDays, weeklySummary]);

  const fileName =
    period === "daily"
      ? `behealth-recap-harian-${selectedDailyRecord?.dateIso ?? "hari-ini"}.png`
      : `behealth-recap-mingguan-${todayIso || "7-hari"}.png`;

  function handleGenerateCard() {
    setGeneratedKey((prev) => prev + 1);
    setStatusNotice(
      period === "daily"
        ? `Kartu Recap Harian (${shortDateFromFull(selectedDailyRecord?.fullDateLabel ?? "")}) berhasil di-generate dan siap dibagikan!`
        : `Kartu Recap Mingguan (${weeklySummary.rangeLabel}) berhasil di-generate dan siap dibagikan!`
    );
  }

  async function renderCardDataUrl(): Promise<string | null> {
    if (!cardRef.current) return null;
    return toPng(cardRef.current, {
      cacheBust: true,
      pixelRatio: 2,
    });
  }

  function triggerDownload(dataUrl: string) {
    const link = document.createElement("a");
    link.download = fileName;
    link.href = dataUrl;
    link.click();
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
      const dataUrl = await renderCardDataUrl();
      if (!dataUrl) return;
      triggerDownload(dataUrl);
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
      const dataUrl = await renderCardDataUrl();
      if (!dataUrl) return;

      const response = await fetch(dataUrl);
      const blob = await response.blob();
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
      triggerDownload(dataUrl);
      const copied = await copyCaptionQuiet();
      setStatusNotice(
        copied
          ? "Kartu PNG diunduh & caption disalin! Siap diunggah ke Instagram, TikTok, WhatsApp, atau media sosial pilihanmu."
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

  async function handleSocialPlatformShare(
    platform: "instagram" | "tiktok" | "whatsapp" | "x"
  ) {
    setIsExporting(true);
    try {
      if (platform === "instagram" || platform === "tiktok") {
        const dataUrl = await renderCardDataUrl();
        if (dataUrl) triggerDownload(dataUrl);
        await copyCaptionQuiet();
        const label = platform === "instagram" ? "Instagram" : "TikTok";
        setStatusNotice(
          `Kartu PNG telah diunduh & caption disalin! Buka ${label} lalu pilih gambar ${fileName} dari galerimu.`
        );
        return;
      }

      if (platform === "whatsapp") {
        const dataUrl = await renderCardDataUrl();
        if (dataUrl) triggerDownload(dataUrl);
        const waUrl = `https://wa.me/?text=${encodeURIComponent(shareCaption)}`;
        window.open(waUrl, "_blank", "noopener,noreferrer");
        setStatusNotice(
          "WhatsApp dibuka dengan teks recap & kartu PNG ikut diunduh untuk dilampirkan."
        );
        return;
      }

      const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareCaption)}`;
      window.open(xUrl, "_blank", "noopener,noreferrer");
      setStatusNotice("Jendela berbagi X / Twitter telah dibuka.");
    } catch {
      setStatusNotice("Gagal menyiapkan konten bagikan. Coba Unduh PNG.");
    } finally {
      setIsExporting(false);
    }
  }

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
              Pilih periode harian atau mingguan, atur format &amp; warna kartu,
              lalu generate untuk dibagikan ke media sosial favoritmu.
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

          {/* 2. Format Rasio Kartu */}
          <div className="space-y-2">
            <span className="recap-control-label">Format Kartu</span>
            <div
              className="recap-segment-grid"
              role="radiogroup"
              aria-label="Pilih format rasio kartu"
            >
              <button
                type="button"
                role="radio"
                aria-checked={format === "story"}
                onClick={() => setFormat("story")}
                className={cn(
                  "recap-segment-btn",
                  format === "story" && "active"
                )}
              >
                <Smartphone className="h-4 w-4" />
                <span>Story (9:16)</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={format === "feed"}
                onClick={() => setFormat("feed")}
                className={cn(
                  "recap-segment-btn",
                  format === "feed" && "active"
                )}
              >
                <Square className="h-4 w-4" />
                <span>Feed (4:5)</span>
              </button>
            </div>
          </div>

          {/* 3. Tema Visual Kartu */}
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
              Unduh &amp; Bagikan ke Media Sosial
            </h4>
            <p className="mt-0.5 text-xs font-semibold text-slate-muted">
              Simpan sebagai gambar PNG tajam atau bagikan langsung ke
              Instagram, TikTok, WhatsApp, X, dan aplikasi lainnya.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <TactileButton
              onClick={handleDownloadPng}
              disabled={isExporting}
              className="w-full py-2.5 text-xs"
            >
              <Download className="h-4 w-4" />
              <span>{isExporting ? "Memproses..." : "Unduh Gambar PNG"}</span>
            </TactileButton>

            <TactileButton
              variant="outline"
              onClick={handleNativeShare}
              disabled={isExporting}
              className="w-full py-2.5 text-xs"
            >
              <Share2 className="h-4 w-4" />
              <span>Bagikan Sekarang</span>
            </TactileButton>
          </div>

          <div className="recap-social-grid">
            <button
              type="button"
              disabled={isExporting}
              onClick={() => handleSocialPlatformShare("instagram")}
              className="recap-social-btn social-ig"
            >
              <Camera className="h-4 w-4" />
              <span>Instagram</span>
            </button>

            <button
              type="button"
              disabled={isExporting}
              onClick={() => handleSocialPlatformShare("tiktok")}
              className="recap-social-btn social-tt"
            >
              <Video className="h-4 w-4" />
              <span>TikTok</span>
            </button>

            <button
              type="button"
              disabled={isExporting}
              onClick={() => handleSocialPlatformShare("whatsapp")}
              className="recap-social-btn social-wa"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp</span>
            </button>

            <button
              type="button"
              disabled={isExporting}
              onClick={() => handleSocialPlatformShare("x")}
              className="recap-social-btn social-x"
            >
              <Send className="h-4 w-4" />
              <span>X / Twitter</span>
            </button>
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
          <span className="recap-stage-badge">
            {format === "story"
              ? "Story 9:16 • 720×1280px"
              : "Feed 4:5 • 720×900px"}
          </span>
        </div>

        <div className="recap-stage-canvas">
          <RecapCard
            ref={cardRef}
            period={period}
            format={format}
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
      </GlassCard>
    </div>
  );
}
