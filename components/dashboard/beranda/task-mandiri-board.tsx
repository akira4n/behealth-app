"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { cn, PILLAR_LABELS } from "@/lib/utils";

export function TaskMandiriBoard() {
  const { tasks, stats } = useDashboard();
  const completedTasks = tasks.filter((task) => task.completed);

  return (
    <GlassCard className="task-board-card">
      <div className="task-board-head">
        <div className="streak-progress-wrap">
          <strong className="text-sm text-slate-strong">
            Streak Aman (Min. 1 Pilar)
          </strong>
          <div
            className="streak-track"
            role="progressbar"
            aria-label="Progress Streak Aman berbasis pilar"
            aria-valuenow={stats.pillarProgressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={cn(
                "streak-fill",
                !stats.isStreakSafe && "streak-fill-pending"
              )}
              style={{ width: `${stats.pillarProgressPercent}%` }}
            />
            {stats.activePillarsCount >= 2 ? (
              <span
                className="streak-threshold-mark"
                style={{ left: `${100 / stats.activePillarsCount}%` }}
                aria-hidden="true"
              />
            ) : null}
          </div>
          <span
            className={cn(
              "text-[13px] font-extrabold whitespace-nowrap",
              stats.isStreakSafe ? "streak-ratio-safe" : "text-amber-ink"
            )}
          >
            {stats.completedPillarsCount}/{stats.activePillarsCount} Pilar
            &nbsp;&bull;&nbsp;
            {stats.pillarProgressPercent}%
          </span>
        </div>
      </div>

      {completedTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-slate-strong/15 bg-dash-canvas/60 px-4 py-7 text-center">
          <p className="text-sm font-extrabold text-slate-strong">
            Belum ada pencapaian selesai hari ini
          </p>
          <p className="text-xs font-semibold text-slate-muted">
            Tekan salah satu pilar di atas untuk mulai mengerjakan aktivitas di
            Ruang Fokus atau Ruang Pemulihan.
          </p>
        </div>
      ) : (
        <div className="task-ref-list" aria-label="Pencapaian selesai hari ini">
          {completedTasks.map((task) => (
            <div key={task.id} className="task-ref-item done">
              <div className="task-record-row">
                <span className="task-check-circle" aria-hidden="true">
                  ✓
                </span>
                <div className="task-ref-meta">
                  <strong>{task.title}</strong>
                  <span>
                    {PILLAR_LABELS[task.category]} &bull; {task.meta}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
