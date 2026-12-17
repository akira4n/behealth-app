"use client";

import { History } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { cn } from "@/lib/utils";
import type { CompletedTaskLog } from "@/lib/types/dashboard";

interface FuelHistoryEntry {
  id: string;
  activity: "Minum Air" | "Makan Bergizi";
  amount: string;
  kind: "water" | "meals";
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

function normalizeFuelLog(log: CompletedTaskLog): FuelHistoryEntry {
  const lowerTitle = log.title.toLowerCase();
  const isWater =
    lowerTitle.includes("minum") ||
    lowerTitle.includes("air") ||
    log.meta.toLowerCase().includes("gelas");

  const numberMatch = log.meta.match(/\d+/);
  const parsedValue = numberMatch ? Number.parseInt(numberMatch[0], 10) : null;

  if (isWater) {
    const glasses = parsedValue && parsedValue > 0 ? parsedValue : 8;
    return {
      id: log.id,
      activity: "Minum Air",
      amount: `${glasses} gelas`,
      kind: "water",
    };
  }

  const meals = parsedValue && parsedValue > 0 ? parsedValue : 3;
  return {
    id: log.id,
    activity: "Makan Bergizi",
    amount: `${meals} kali`,
    kind: "meals",
  };
}

export function FuelHistoryTable() {
  const { calendarDays, fuelTracker } = useDashboard();

  const mealsCount =
    (fuelTracker.mealsDone.pagi ? 1 : 0) +
    (fuelTracker.mealsDone.siang ? 1 : 0) +
    (fuelTracker.mealsDone.malam ? 1 : 0);

  // Urutkan terbaru di atas: Hari Ini -> kemarin -> mundur sampai 28 hari terakhir
  const chronologicalDesc = [...calendarDays].reverse();

  const rowsByDay = chronologicalDesc.map((day) => {
    if (day.isToday) {
      const todayEntries: FuelHistoryEntry[] = [];
      if (fuelTracker.waterGlasses >= 1) {
        todayEntries.push({
          id: `${day.dateIso}-today-water`,
          activity: "Minum Air",
          amount: `${fuelTracker.waterGlasses} gelas`,
          kind: "water",
        });
      }
      if (mealsCount >= 1) {
        todayEntries.push({
          id: `${day.dateIso}-today-meals`,
          activity: "Makan Bergizi",
          amount: `${mealsCount} kali`,
          kind: "meals",
        });
      }
      return { day, entries: todayEntries };
    }

    const pastEntries = day.completedTasks
      .filter((task) => task.category === "fuel")
      .map(normalizeFuelLog);

    // Pastikan urutan konsisten: Minum Air dulu, lalu Makan Bergizi (dan tanpa duplikat jenis)
    const deduped: FuelHistoryEntry[] = [];
    const waterEntry = pastEntries.find((item) => item.kind === "water");
    const mealsEntry = pastEntries.find((item) => item.kind === "meals");
    if (waterEntry) deduped.push(waterEntry);
    if (mealsEntry) deduped.push(mealsEntry);

    return { day, entries: deduped };
  });

  const totalFuelCount = rowsByDay.reduce(
    (sum, item) => sum + item.entries.length,
    0
  );

  return (
    <GlassCard className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="accordion-icon bg-emerald-tint text-emerald-ink">
            <History className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-slate-strong">
              Catatan Riwayat Fuel (28 Hari Terakhir)
            </h3>
            <p className="text-xs font-semibold text-slate-muted">
              Urut dari hari ini mundur hingga 28 hari sebelumnya. Catatan minum
              air dan makan bergizi di tanggal yang sama otomatis dikelompokkan.
            </p>
          </div>
        </div>

        <span className="accordion-badge bg-emerald-tint text-emerald-ink">
          {totalFuelCount} Catatan Tercatat
        </span>
      </div>

      <div className="body-history-wrap">
        <table
          className="body-history-table"
          aria-label="Tabel Catatan Riwayat Aktivitas Fuel 28 Hari Terakhir"
        >
          <thead>
            <tr>
              <th scope="col">Tanggal</th>
              <th scope="col">Nama Aktivitas</th>
              <th scope="col">Jumlah</th>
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
                          entry.kind === "water" ? "unit-water" : "unit-meals"
                        )}
                      >
                        {entry.amount}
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
