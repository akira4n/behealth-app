"use client";

import Link from "next/link";
import { ArrowLeft, Check, Droplets, Minus, Plus, Utensils } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { TactileButton } from "@/components/ui/tactile-button";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { FuelHistoryTable } from "@/components/dashboard/pemulihan/fuel-history-table";
import { cn, FUEL_PRESETS, MEAL_SLOTS } from "@/lib/utils";

export function FuelView() {
  const { fuelTracker, setWaterGlasses, toggleMealSlot } = useDashboard();

  const waterPct = Math.round((fuelTracker.waterGlasses / 8) * 100);
  const mealsCount =
    (fuelTracker.mealsDone.pagi ? 1 : 0) +
    (fuelTracker.mealsDone.siang ? 1 : 0) +
    (fuelTracker.mealsDone.malam ? 1 : 0);

  const isWaterDone = fuelTracker.waterGlasses >= 8;
  const isMealsDone = mealsCount >= 3;

  return (
    <div className="space-y-5">
      <GlassCard className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-strong">
              Target Hidrasi &amp; Nutrisi Harian
            </h3>
            <p className="mt-1 text-sm font-semibold text-slate-muted">
              Catat asupan air minum (maksimal 8 gelas / ±2 liter) dan ceklis
              jadwal makan bergizi (pagi, siang, malam).
            </p>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-strong/15 bg-white px-3 py-2 text-xs font-extrabold text-slate-strong transition-colors hover:bg-dash-canvas"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Beranda</span>
          </Link>
        </div>

        <div className="preset-two-grid">
          {FUEL_PRESETS.map((preset) => {
            const isWater = preset.key === "water_2l";
            const isCompleted = isWater ? isWaterDone : isMealsDone;
            const hasProgress = isWater
              ? fuelTracker.waterGlasses > 0
              : mealsCount > 0;

            return (
              <div
                key={preset.key}
                className={cn(
                  "preset-choice-card",
                  isCompleted && "is-completed",
                  !isCompleted && hasProgress && "is-active"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "preset-icon-badge",
                        isWater
                          ? "bg-blue-tint text-blue-ink"
                          : "bg-emerald-tint text-emerald-ink"
                      )}
                    >
                      {isWater ? (
                        <Droplets className="h-4 w-4" />
                      ) : (
                        <Utensils className="h-4 w-4" />
                      )}
                    </span>
                    <div>
                      <strong className="block text-sm font-extrabold text-slate-strong">
                        {preset.title}
                      </strong>
                      <span className="text-xs font-bold text-slate-muted">
                        {isWater
                          ? `${fuelTracker.waterGlasses} / 8 Gelas (±${(
                              fuelTracker.waterGlasses * 0.25
                            ).toFixed(2)}L)`
                          : `${mealsCount} / 3 Kali Makan`}
                      </span>
                    </div>
                  </div>

                  <span
                    className={cn(
                      "preset-status-chip",
                      isCompleted
                        ? "status-done"
                        : hasProgress
                          ? "status-active"
                          : "status-idle"
                    )}
                  >
                    {isCompleted
                      ? "Selesai ✓"
                      : hasProgress
                        ? "Berjalan"
                        : "Belum Mulai"}
                  </span>
                </div>

                <p className="text-xs font-semibold text-slate-muted">
                  {preset.description}
                </p>

                {isWater ? (
                  <div className="fuel-water-row">
                    <div className="water-glass-anim" aria-hidden="true">
                      <div
                        className="water-wave-fill"
                        style={{ height: `${waterPct}%` }}
                      />
                    </div>

                    <div className="flex flex-1 items-center gap-2">
                      <button
                        type="button"
                        aria-label="Kurangi 1 gelas air"
                        className="water-step-btn"
                        disabled={fuelTracker.waterGlasses <= 0}
                        onClick={() =>
                          setWaterGlasses(fuelTracker.waterGlasses - 1)
                        }
                      >
                        <Minus className="h-4 w-4" />
                      </button>

                      <TactileButton
                        className="flex-1 py-2 text-xs"
                        onClick={() =>
                          setWaterGlasses(
                            Math.min(8, fuelTracker.waterGlasses + 1)
                          )
                        }
                        disabled={fuelTracker.waterGlasses >= 8}
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={2.6} />
                        <span>
                          {fuelTracker.waterGlasses >= 8
                            ? "Target 2L Tercapai ✓"
                            : "+1 Gelas (250ml)"}
                        </span>
                      </TactileButton>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {MEAL_SLOTS.map((slot) => {
                      const done = fuelTracker.mealsDone[slot.key];
                      return (
                        <button
                          key={slot.key}
                          type="button"
                          aria-pressed={done}
                          onClick={() => toggleMealSlot(slot.key)}
                          className={cn("meal-slot-btn", done && "is-done")}
                        >
                          <span className="meal-slot-check" aria-hidden="true">
                            {done ? (
                              <Check className="h-3 w-3" strokeWidth={3} />
                            ) : null}
                          </span>
                          <span>{slot.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </GlassCard>

      <FuelHistoryTable />
    </div>
  );
}
