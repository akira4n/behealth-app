"use client";

import { History } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { cn, SOUL_READING_LABELS } from "@/lib/utils";
import type { CompletedTaskLog, SoulReadingType } from "@/lib/types/dashboard";

interface SoulHistoryEntry {
  id: string;
  readingType: SoulReadingType;
  categoryLabel: string;
  title: string;
  pagesLabel: string;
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

function parseSoulLog(log: CompletedTaskLog): SoulHistoryEntry {
  const lowerMeta = log.meta.toLowerCase();

  let readingType: SoulReadingType = "buku";
  if (lowerMeta.includes("kitab")) {
    readingType = "kitab_suci";
  } else if (lowerMeta.includes("artikel")) {
    readingType = "artikel";
  }

  const numberMatch = log.meta.match(/\d+/);
  const pages = numberMatch ? Number.parseInt(numberMatch[0], 10) : 1;

  return {
    id: log.id,
    readingType,
    categoryLabel: SOUL_READING_LABELS[readingType],
    title: log.title,
    pagesLabel: `${pages} halaman`,
  };
}

function categoryPillClass(type: SoulReadingType): string {
  switch (type) {
    case "buku":
      return "cat-buku";
    case "kitab_suci":
      return "cat-kitab";
    case "artikel":
      return "cat-artikel";
  }
}

export function SoulHistoryTable() {
  const { calendarDays, tasks } = useDashboard();

  // Urutkan terbaru di atas: Hari Ini -> kemarin -> mundur sampai 28 hari terakhir
  const chronologicalDesc = [...calendarDays].reverse();

  const todaySoulEntries: SoulHistoryEntry[] = tasks
    .filter((task) => task.category === "soul" && task.completed)
    .map((task) => {
      if (task.soulReading) {
        return {
          id: task.id,
          readingType: task.soulReading.readingType,
          categoryLabel: SOUL_READING_LABELS[task.soulReading.readingType],
          title: task.title,
          pagesLabel: `${task.soulReading.pages} halaman`,
        };
      }
      return parseSoulLog({
        id: task.id,
        title: task.title,
        category: "soul",
        meta: task.meta,
      });
    });

  const rowsByDay = chronologicalDesc.map((day) => {
    if (day.isToday) {
      return { day, entries: todaySoulEntries };
    }

    const pastEntries = day.completedTasks
      .filter((task) => task.category === "soul")
      .map(parseSoulLog);

    return { day, entries: pastEntries };
  });

  const totalSoulCount = rowsByDay.reduce(
    (sum, item) => sum + item.entries.length,
    0
  );

  return (
    <GlassCard className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="accordion-icon bg-violet-tint text-violet-ink">
            <History className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-slate-strong">
              Catatan Riwayat Soul (28 Hari Terakhir)
            </h3>
            <p className="text-xs font-semibold text-slate-muted">
              Urut dari hari ini mundur hingga 28 hari sebelumnya. Bacaan Buku,
              Kitab Suci, dan Artikel di tanggal yang sama otomatis
              dikelompokkan.
            </p>
          </div>
        </div>

        <span className="accordion-badge bg-violet-tint text-violet-ink">
          {totalSoulCount} Bacaan Tercatat
        </span>
      </div>

      <div className="body-history-wrap">
        <table
          className="body-history-table soul-history-table"
          aria-label="Tabel Catatan Riwayat Bacaan Soul 28 Hari Terakhir"
        >
          <thead>
            <tr>
              <th scope="col">Tanggal</th>
              <th scope="col">Kategori</th>
              <th scope="col">Judul</th>
              <th scope="col">Halaman</th>
            </tr>
          </thead>

          {rowsByDay.map(({ day, entries }) => {
            const { weekday, datePart } = splitFullDateLabel(day.fullDateLabel);

            if (entries.length === 0) {
              return (
                <tbody key={day.dateIso} className="body-date-group">
                  <tr className="body-row-empty">
                    <td className="body-col-date soul-col-date">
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
                    <td className="soul-col-cat is-empty">—</td>
                    <td className="body-col-activity is-empty">—</td>
                    <td className="body-col-time soul-col-pages is-empty">—</td>
                  </tr>
                </tbody>
              );
            }

            return (
              <tbody key={day.dateIso} className="body-date-group">
                {entries.map((entry, idx) => (
                  <tr key={entry.id}>
                    {idx === 0 ? (
                      <td
                        className="body-col-date soul-col-date"
                        rowSpan={entries.length}
                      >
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

                    <td className="soul-col-cat">
                      <span
                        className={cn(
                          "soul-cat-pill",
                          categoryPillClass(entry.readingType)
                        )}
                      >
                        {entry.categoryLabel}
                      </span>
                    </td>

                    <td className="body-col-activity">
                      <strong>{entry.title}</strong>
                    </td>

                    <td className="body-col-time soul-col-pages">
                      <span className="body-time-pill unit-pages">
                        {entry.pagesLabel}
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
