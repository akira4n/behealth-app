"use client";

import { History } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { cn } from "@/lib/utils";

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

export function BodyHistoryTable() {
  const { calendarDays } = useDashboard();

  // Urutkan terbaru di atas: Hari Ini -> kemarin -> mundur sampai 28 hari terakhir
  const chronologicalDesc = [...calendarDays].reverse();

  const totalBodyCount = chronologicalDesc.reduce(
    (sum, day) =>
      sum + day.completedTasks.filter((task) => task.category === "body").length,
    0
  );

  return (
    <GlassCard className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="accordion-icon bg-amber-tint text-amber-ink">
            <History className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-slate-strong">
              Catatan Riwayat Body (28 Hari Terakhir)
            </h3>
            <p className="text-xs font-semibold text-slate-muted">
              Urut dari hari ini mundur hingga 28 hari sebelumnya. Aktivitas di
              tanggal yang sama otomatis dikelompokkan.
            </p>
          </div>
        </div>

        <span className="accordion-badge bg-amber-tint text-amber-ink">
          {totalBodyCount} Aktivitas Tercatat
        </span>
      </div>

      <div className="body-history-wrap">
        <table
          className="body-history-table"
          aria-label="Tabel Catatan Riwayat Aktivitas Body 28 Hari Terakhir"
        >
          <thead>
            <tr>
              <th scope="col">Tanggal</th>
              <th scope="col">Nama Aktivitas</th>
              <th scope="col">Waktu</th>
            </tr>
          </thead>

          {chronologicalDesc.map((day) => {
            const bodyItems = day.completedTasks.filter(
              (task) => task.category === "body"
            );
            const { weekday, datePart } = splitFullDateLabel(day.fullDateLabel);

            if (bodyItems.length === 0) {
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
                {bodyItems.map((item, idx) => {
                  const isRep = item.meta.toLowerCase().includes("rep");
                  return (
                    <tr key={item.id}>
                      {idx === 0 ? (
                        <td
                          className="body-col-date"
                          rowSpan={bodyItems.length}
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

                      <td className="body-col-activity">
                        <strong>{item.title}</strong>
                      </td>

                      <td className="body-col-time">
                        <span
                          className={cn(
                            "body-time-pill",
                            isRep ? "unit-rep" : "unit-menit"
                          )}
                        >
                          {item.meta}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            );
          })}
        </table>
      </div>
    </GlassCard>
  );
}
