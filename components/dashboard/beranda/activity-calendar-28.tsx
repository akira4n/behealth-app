"use client";

import { useState } from "react";
import { CalendarDays, Check } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { cn, getHeatmapLevel, PILLAR_LABELS } from "@/lib/utils";
import type { HeatmapLevel } from "@/lib/types/dashboard";

const LEGEND_LEVELS: readonly { level: HeatmapLevel; label: string }[] = [
  { level: 0, label: "0 task selesai" },
  { level: 1, label: "1 task selesai" },
  { level: 2, label: "2 task selesai" },
  { level: 3, label: "3 task selesai" },
  { level: 4, label: "4+ task selesai" },
] as const;

export function ActivityCalendar28() {
  const { calendarDays } = useDashboard();
  const defaultDay = calendarDays[calendarDays.length - 1];
  const [selectedDateIso, setSelectedDateIso] = useState<string>(
    defaultDay?.dateIso ?? ""
  );

  const selectedDay =
    calendarDays.find((day) => day.dateIso === selectedDateIso) ?? defaultDay;

  if (!selectedDay) return null;

  const weekdayHeaders = calendarDays.slice(0, 7).map((day) => day.weekdayShort);
  const selectedCount = selectedDay.completedTasks.length;
  const selectedLevel = getHeatmapLevel(selectedCount);

  return (
    <div
      className="cal-section-grid"
      aria-label="Kalender Aktivitas 28 Hari Terakhir dan Keterangan"
    >
      {/* Left: 7x4 28-Day Activity Calendar */}
      <GlassCard className="cal-board-card">
        <div className="cal-head">
          <div>
            <h3 className="cal-title">Kalender 28 Hari Terakhir</h3>
            <p className="cal-subtitle">
              Pilih tanggal untuk melihat pencapaian hari tersebut
            </p>
          </div>

          <div className="cal-legend" aria-label="Legenda intensitas warna">
            <span>Sedikit</span>
            <div className="cal-legend-swatches">
              {LEGEND_LEVELS.map((item) => (
                <span
                  key={item.level}
                  title={item.label}
                  className={cn("cal-legend-box", `cal-l${item.level}`)}
                />
              ))}
            </div>
            <span>Banyak</span>
          </div>
        </div>

        <div className="cal-weekdays" aria-hidden="true">
          {weekdayHeaders.map((weekday, idx) => (
            <span key={`${weekday}-${idx}`}>{weekday}</span>
          ))}
        </div>

        <div className="cal-grid-28" role="grid" aria-label="Grid 28 hari">
          {calendarDays.map((day) => {
            const count = day.completedTasks.length;
            const level = getHeatmapLevel(count);
            const isSelected = day.dateIso === selectedDay.dateIso;

            return (
              <button
                key={day.dateIso}
                type="button"
                className={cn(
                  "cal-cell",
                  `cal-l${level}`,
                  isSelected && "is-selected",
                  day.isToday && "is-today"
                )}
                aria-pressed={isSelected}
                aria-label={`${day.fullDateLabel} — ${count} task selesai${
                  day.isToday ? " (Hari Ini)" : ""
                }`}
                onClick={() => setSelectedDateIso(day.dateIso)}
              >
                <span className="cal-day-num">{day.dayNumber}</span>
                {day.isToday ? (
                  <span className="cal-today-dot" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Right: Keterangan Panel */}
      <GlassCard className="cal-detail-card" aria-live="polite">
        <div className="cal-detail-head">
          <div className="cal-detail-eyebrow-row">
            <span className="cal-detail-eyebrow">Keterangan</span>
            {selectedDay.isToday ? (
              <span className="cal-today-pill">Hari Ini</span>
            ) : null}
          </div>

          <h3 className="cal-detail-date">{selectedDay.fullDateLabel}</h3>

          <div className="cal-detail-summary">
            <span
              className={cn("cal-summary-swatch", `cal-l${selectedLevel}`)}
              aria-hidden="true"
            />
            <strong>{selectedCount} Task Selesai</strong>
          </div>
        </div>

        {selectedCount === 0 ? (
          <div className="cal-detail-empty">
            <CalendarDays className="h-7 w-7 text-slate-muted" />
            <strong>Belum ada task selesai</strong>
            <p>
              Tidak ada task yang tercapai pada tanggal ini. Istirahat sejenak
              juga bagian dari ritme sehat.
            </p>
          </div>
        ) : (
          <ul className="cal-detail-list">
            {selectedDay.completedTasks.map((task) => (
              <li key={task.id} className="cal-detail-item">
                <span className="cal-done-dot" aria-hidden="true">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
                <div className="cal-detail-item-body">
                  <strong>{task.title}</strong>
                  <div className="cal-detail-item-meta">
                    <span
                      className={cn(
                        "cal-pillar-pill",
                        `pillar-${task.category}`
                      )}
                    >
                      {PILLAR_LABELS[task.category]}
                    </span>
                    <span className="cal-meta-duration">{task.meta}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>
    </div>
  );
}
