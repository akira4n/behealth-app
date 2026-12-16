"use client";

import { History } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { cn } from "@/lib/utils";
import type { CompletedTaskLog } from "@/lib/types/dashboard";

interface FocusHistoryEntry {
  id: string;
  activity: string;
  durationLabel: string;
  kind: "detox" | "focus";
}

function splitFullDateLabel(fullDateLabel: string): {
  weekday: string;
  datePart: string;
} {
  const parts = fullDateLabel.split(", ");
  if (parts.length === 2) {
    return { weekday: parts[0], datePart: parts[1] };
  }
  return { weekday: "", datePart: fullDateLabel };
}

function normalizeFocusLog(log: CompletedTaskLog): FocusHistoryEntry {
  const lowerTitle = log.title.toLowerCase();
  const lowerMeta = log.meta.toLowerCase();
  const isDetox =
    lowerTitle.includes("detox") || lowerTitle.includes("istirahat");

  let durationLabel = log.meta;
  if (lowerMeta.includes("jam")) {
    const hourMatch = lowerMeta.match(/\d+/);
    const hours = hourMatch ? Number.parseInt(hourMatch[0], 10) : 1;
    durationLabel = `${hours} jam`;
  } else {
    const minMatch = lowerMeta.match(/\d+/);
    if (minMatch) {
      const mins = Number.parseInt(minMatch[0], 10);
      durationLabel = mins === 60 ? "1 jam" : `${mins} menit`;
    } else {
      durationLabel = isDetox ? "15 menit" : "25 menit";
    }
  }

  return {
    id: log.id,
    activity: isDetox ? "Istirahat Mata / Detox" : "Fokus Kerja",
    durationLabel,
    kind: isDetox ? "detox" : "focus",
  };
}

export function FocusHistoryTable() {
  const { calendarDays } = useDashboard();

  // Urutkan terbaru di atas: Hari Ini -> kemarin -> mundur sampai 28 hari terakhir
  const chronologicalDesc = [...calendarDays].reverse();

  const rowsByDay = chronologicalDesc.map((day) => {
    const focusEntries = day.completedTasks
      .filter((task) => task.category === "digital")
      .map(normalizeFocusLog);

    return { day, entries: focusEntries };
  });

  const totalSessions = rowsByDay.reduce(
    (sum, item) => sum + item.entries.length,
    0
  );

  return (
    <GlassCard className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="accordion-icon bg-blue-tint text-blue-ink">
            <History className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-slate-strong">
              Catatan Riwayat Ruang Fokus (28 Hari Terakhir)
            </h3>
            <p className="text-xs font-semibold text-slate-muted">
              Urut dari hari ini mundur hingga 28 hari sebelumnya. Sesi di
              tanggal yang sama otomatis dikelompokkan.
            </p>
          </div>
        </div>

        <span className="accordion-badge bg-blue-tint text-blue-ink">
          {totalSessions} Sesi Tercatat
        </span>
      </div>

      <div className="body-history-wrap">
        <table
          className="body-history-table"
          aria-label="Tabel Catatan Riwayat Ruang Fokus 28 Hari Terakhir"
        >
          <thead>
            <tr>
              <th scope="col">Tanggal</th>
              <th scope="col">Aktivitas</th>
              <th scope="col">Panjang Sesi</th>
            </tr>
          </thead>

          {rowsByDay.map(({ day, entries }) => {
            const { weekday, datePart } = splitFullDateLabel(day.fullDateLabel);

            if (entries.length === 0) {
              return (
                <tbody key={day.dateIso} className="body-date-group">
                  <tr className="body-row-empty">
                    <td className="body-col-date">
                      <div className="body-date-cell">
                        <strong>{datePart}</strong>
                        <span className="body-date-sub">
                          {weekday}
                          {day.isToday ? (
                            <span className="body-today-tag">Hari Ini</span>
                          ) : null}
                        </span>
                      </div>
                    </td>
                    <td className="body-col-activity is-empty">—</td>
                    <td className="body-col-time is-empty">—</td>
                  </tr>
                </tbody>
              );
            }

            return (
              <tbody key={day.dateIso} className="body-date-group">
                {entries.map((entry, idx) => (
                  <tr key={entry.id}>
                    {idx === 0 ? (
                      <td className="body-col-date" rowSpan={entries.length}>
                        <div className="body-date-cell">
                          <strong>{datePart}</strong>
                          <span className="body-date-sub">
                            {weekday}
                            {day.isToday ? (
                              <span className="body-today-tag">Hari Ini</span>
                            ) : null}
                          </span>
                        </div>
                      </td>
                    ) : null}

                    <td className="body-col-activity">
                      <strong>{entry.activity}</strong>
                    </td>

                    <td className="body-col-time">
                      <span
                        className={cn(
                          "body-time-pill",
                          entry.kind === "detox" ? "unit-detox" : "unit-focus"
                        )}
                      >
                        {entry.durationLabel}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            );
          })}
        </table>
      </div>
    </GlassCard>
  );
}
