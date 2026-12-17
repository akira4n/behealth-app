"use client";

import { forwardRef } from "react";
import { Check, Clock, Droplets, Sparkles, Zap } from "lucide-react";
import { MascotAvatar } from "@/components/dashboard/mascot-avatar";
import { StreakFlameIcon } from "@/components/dashboard/beranda/streak-flame-icon";
import { cn, PILLAR_LABELS } from "@/lib/utils";
import type {
  CalendarDayRecord,
  CompletedTaskLog,
  Gender,
  PillarCategory,
} from "@/lib/types/dashboard";

export type RecapPeriod = "daily" | "weekly";
export type RecapCardTheme = "mint" | "lavender" | "midnight" | "sunrise";

export interface WeeklyPillarBreakdown {
  digital: {
    eyeDetoxMinutes: number;
    focusWorkMinutes: number;
  };
  body: {
    totalReps: number;
    totalMinutes: number;
  };
  fuel: {
    waterLiters: number;
    totalMeals: number;
  };
  soul: {
    bukuPages: number;
    kitabSuciPages: number;
    artikelPages: number;
  };
}

export interface WeeklyRecapSummary {
  rangeLabel: string;
  totalTasks: number;
  activeDays: number;
  days: {
    dateIso: string;
    weekdayShort: string;
    dayNumber: number;
    count: number;
    isToday: boolean;
  }[];
  pillarCounts: Record<PillarCategory, number>;
  breakdown: WeeklyPillarBreakdown;
}

interface RecapCardProps {
  period: RecapPeriod;
  cardTheme: RecapCardTheme;
  userName: string;
  motto: string;
  gender: Gender;
  streakDays: number;
  isStreakSafe: boolean;
  dailyRecord: CalendarDayRecord;
  weeklySummary: WeeklyRecapSummary;
  animatePulseKey: number;
}

const PILLARS: readonly PillarCategory[] = ["digital", "body", "fuel", "soul"];

function PillarMiniIcon({ category }: { category: PillarCategory }) {
  switch (category) {
    case "digital":
      return <Clock className="h-3.5 w-3.5" />;
    case "body":
      return <Zap className="h-3.5 w-3.5" />;
    case "fuel":
      return <Droplets className="h-3.5 w-3.5" />;
    case "soul":
      return <Sparkles className="h-3.5 w-3.5" />;
  }
}

export const RecapCard = forwardRef<HTMLDivElement, RecapCardProps>(
  function RecapCard(
    {
      period,
      cardTheme,
      userName,
      motto,
      gender,
      streakDays,
      isStreakSafe,
      dailyRecord,
      weeklySummary,
      animatePulseKey,
    },
    ref
  ) {
    const isDaily = period === "daily";

    const dailyItems = dailyRecord.completedTasks;
    const dailyPillarsDone = new Set(dailyItems.map((item) => item.category));
    const maxDailyList = 6;
    const visibleDailyItems = dailyItems.slice(0, maxDailyList);
    const hiddenDailyCount = Math.max(
      0,
      dailyItems.length - visibleDailyItems.length
    );

    const maxWeeklyDayCount = Math.max(
      1,
      ...weeklySummary.days.map((day) => day.count)
    );

    return (
      <div
        key={animatePulseKey}
        ref={ref}
        className={cn(
          "recap-card",
          `recap-theme-${cardTheme}`,
          "recap-format-story"
        )}
      >
        {/* Ambient Decorative Circles */}
        <span className="recap-orb-deco recap-orb-a" aria-hidden="true" />
        <span className="recap-orb-deco recap-orb-b" aria-hidden="true" />

        <div className="recap-card-inner">
          {/* Header Brand + Period Pill */}
          <div className="recap-card-top">
            <div className="recap-brand">
              <svg
                className="recap-brand-mark"
                viewBox="0 0 36 36"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="2"
                  y="2"
                  width="32"
                  height="32"
                  rx="10"
                  fill="currentColor"
                  opacity="0.18"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="8.5"
                  stroke="currentColor"
                  strokeWidth="2.1"
                />
                <ellipse
                  cx="18"
                  cy="18"
                  rx="4"
                  ry="8.5"
                  stroke="currentColor"
                  strokeWidth="1.9"
                />
                <line
                  x1="9.5"
                  y1="18"
                  x2="26.5"
                  y2="18"
                  stroke="currentColor"
                  strokeWidth="1.9"
                />
              </svg>
              <span>BeHealth</span>
            </div>

            <span className="recap-period-pill">
              {isDaily ? "RECAP HARIAN" : "RECAP MINGGUAN"}
            </span>
          </div>

          {/* Identity + Mascot + Streak */}
          <div className="recap-hero-strip">
            <div className="recap-hero-copy">
              <span className="recap-date-label">
                {isDaily ? dailyRecord.fullDateLabel : weeklySummary.rangeLabel}
              </span>
              <h4 className="recap-user-title">{userName}</h4>
              <p className="recap-user-motto">&ldquo;{motto}&rdquo;</p>
              <div className="recap-streak-badge">
                <StreakFlameIcon active={isStreakSafe} size="sm" />
                <span>Streak {streakDays} Hari</span>
              </div>
            </div>

            <div className="recap-mascot-wrap">
              <MascotAvatar gender={gender} className="recap-mascot-svg" />
            </div>
          </div>

          {/* Primary Metrics Strip */}
          {isDaily ? (
            <div className="recap-stats-row">
              <div className="recap-stat-box">
                <strong>{dailyItems.length}</strong>
                <span>Aktivitas Selesai</span>
              </div>
              <div className="recap-stat-box">
                <strong>{dailyPillarsDone.size}/4</strong>
                <span>Pilar Terpenuhi</span>
              </div>
              <div className="recap-stat-box">
                <strong>
                  {Math.round((dailyPillarsDone.size / 4) * 100)}%
                </strong>
                <span>Skor Ritme</span>
              </div>
            </div>
          ) : (
            <div className="recap-stats-row">
              <div className="recap-stat-box">
                <strong>{weeklySummary.totalTasks}</strong>
                <span>Total Pencapaian</span>
              </div>
              <div className="recap-stat-box">
                <strong>{weeklySummary.activeDays}/7</strong>
                <span>Hari Aktif</span>
              </div>
              <div className="recap-stat-box">
                <strong>
                  {Math.round((weeklySummary.activeDays / 7) * 100)}%
                </strong>
                <span>Konsistensi</span>
              </div>
            </div>
          )}

          {/* Main Content Body: Daily Checklist vs Weekly Bar Chart + Breakdown */}
          {isDaily ? (
            <div className="recap-body-panel">
              <div className="recap-pillar-mini-row">
                {PILLARS.map((pillar) => {
                  const hit = dailyPillarsDone.has(pillar);
                  return (
                    <span
                      key={pillar}
                      className={cn("recap-pillar-chip", hit && "is-hit")}
                    >
                      <PillarMiniIcon category={pillar} />
                      <span>{PILLAR_LABELS[pillar]}</span>
                    </span>
                  );
                })}
              </div>

              <div className="recap-section-label">Yang Berhasil Dicapai</div>

              {visibleDailyItems.length === 0 ? (
                <div className="recap-empty-box">
                  Belum ada aktivitas selesai pada tanggal ini — yuk mulai satu
                  langkah sehat hari ini!
                </div>
              ) : (
                <ul className="recap-task-list">
                  {visibleDailyItems.map((item) => (
                    <li key={item.id} className="recap-task-row">
                      <span
                        className={cn(
                          "recap-task-dot",
                          `dot-${item.category}`
                        )}
                        aria-hidden="true"
                      >
                        <Check className="h-2.5 w-2.5" strokeWidth={3.2} />
                      </span>
                      <span className="recap-task-title">{item.title}</span>
                      <span className="recap-task-meta">{item.meta}</span>
                    </li>
                  ))}
                  {hiddenDailyCount > 0 ? (
                    <li className="recap-task-more">
                      +{hiddenDailyCount} aktivitas lainnya tercapai
                    </li>
                  ) : null}
                </ul>
              )}
            </div>
          ) : (
            <div className="recap-body-panel">
              {/* 7-Day Activity Bar Chart */}
              <div className="recap-section-label">Ritme 7 Hari Terakhir</div>
              <div className="recap-week-bars" aria-label="Grafik 7 hari terakhir">
                {weeklySummary.days.map((day) => {
                  const pct =
                    day.count === 0
                      ? 12
                      : Math.max(
                          24,
                          Math.round((day.count / maxWeeklyDayCount) * 100)
                        );
                  return (
                    <div key={day.dateIso} className="recap-bar-col">
                      <span className="recap-bar-num">{day.count}</span>
                      <div className="recap-bar-track">
                        <span
                          className={cn(
                            "recap-bar-fill",
                            day.count === 0 && "is-zero",
                            day.isToday && "is-today"
                          )}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="recap-bar-day">{day.weekdayShort}</span>
                    </div>
                  );
                })}
              </div>

              {/* 4-Pillar Structured Metrics Grid */}
              <div className="recap-section-label">Ringkasan 4 Pilar</div>
              <div className="recap-week-pillars">
                <div className="recap-week-pillar-item">
                  <div className="recap-wp-head">
                    <span
                      className="recap-wp-icon dot-digital"
                      aria-hidden="true"
                    >
                      <PillarMiniIcon category="digital" />
                    </span>
                    <span className="recap-wp-title">Digital</span>
                  </div>
                  <div className="recap-wp-rows">
                    <div className="recap-wp-row">
                      <span>Istirahat mata</span>
                      <strong>
                        {weeklySummary.breakdown.digital.eyeDetoxMinutes} mnt
                      </strong>
                    </div>
                    <div className="recap-wp-row">
                      <span>Fokus kerja</span>
                      <strong>
                        {weeklySummary.breakdown.digital.focusWorkMinutes} mnt
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="recap-week-pillar-item">
                  <div className="recap-wp-head">
                    <span className="recap-wp-icon dot-body" aria-hidden="true">
                      <PillarMiniIcon category="body" />
                    </span>
                    <span className="recap-wp-title">Body</span>
                  </div>
                  <div className="recap-wp-rows">
                    <div className="recap-wp-row">
                      <span>Repetisi</span>
                      <strong>
                        {weeklySummary.breakdown.body.totalReps} rep
                      </strong>
                    </div>
                    <div className="recap-wp-row">
                      <span>Durasi</span>
                      <strong>
                        {weeklySummary.breakdown.body.totalMinutes} mnt
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="recap-week-pillar-item">
                  <div className="recap-wp-head">
                    <span className="recap-wp-icon dot-fuel" aria-hidden="true">
                      <PillarMiniIcon category="fuel" />
                    </span>
                    <span className="recap-wp-title">Fuel</span>
                  </div>
                  <div className="recap-wp-rows">
                    <div className="recap-wp-row">
                      <span>Minum</span>
                      <strong>
                        {Number(
                          weeklySummary.breakdown.fuel.waterLiters.toFixed(2)
                        ).toLocaleString("id-ID")}{" "}
                        L
                      </strong>
                    </div>
                    <div className="recap-wp-row">
                      <span>Makan</span>
                      <strong>
                        {weeklySummary.breakdown.fuel.totalMeals} kali
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="recap-week-pillar-item">
                  <div className="recap-wp-head">
                    <span className="recap-wp-icon dot-soul" aria-hidden="true">
                      <PillarMiniIcon category="soul" />
                    </span>
                    <span className="recap-wp-title">Soul</span>
                  </div>
                  <div className="recap-wp-rows">
                    <div className="recap-wp-row">
                      <span>Buku</span>
                      <strong>
                        {weeklySummary.breakdown.soul.bukuPages} hal
                      </strong>
                    </div>
                    <div className="recap-wp-row">
                      <span>Kitab Suci</span>
                      <strong>
                        {weeklySummary.breakdown.soul.kitabSuciPages} hal
                      </strong>
                    </div>
                    <div className="recap-wp-row">
                      <span>Artikel</span>
                      <strong>
                        {weeklySummary.breakdown.soul.artikelPages} hal
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Footer Branding */}
          <div className="recap-card-footer">
            <span>behealth.app</span>
            <span>#BeHealthRecap</span>
          </div>
        </div>
      </div>
    );
  }
);
