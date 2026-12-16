"use client";

import { Plus, Trash2, X } from "lucide-react";
import type { PillarCategory } from "@/lib/types/dashboard";
import { GlassCard } from "@/components/ui/glass-card";
import { TactileButton } from "@/components/ui/tactile-button";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { cn, PILLAR_LABELS } from "@/lib/utils";

interface TaskMandiriBoardProps {
  activeFilter: PillarCategory | null;
  onClearFilter: () => void;
  onOpenAddModal: () => void;
}

export function TaskMandiriBoard({
  activeFilter,
  onClearFilter,
  onOpenAddModal,
}: TaskMandiriBoardProps) {
  const { tasks, stats, toggleTask, deleteTask } = useDashboard();

  const visibleTasks = activeFilter
    ? tasks.filter((task) => task.category === activeFilter)
    : tasks;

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

        <div className="flex items-center gap-2">
          {activeFilter ? (
            <button
              type="button"
              onClick={onClearFilter}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-strong/15 bg-dash-canvas px-3 py-1.5 text-xs font-extrabold text-slate-body transition-colors hover:bg-white hover:text-slate-strong"
            >
              <span>Filter: {PILLAR_LABELS[activeFilter]}</span>
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}

          <TactileButton onClick={onOpenAddModal}>
            <Plus className="h-4 w-4" strokeWidth={2.6} />
            <span>Tambah Task</span>
          </TactileButton>
        </div>
      </div>

      {visibleTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-strong/15 bg-dash-canvas/60 px-4 py-8 text-center">
          <p className="text-sm font-extrabold text-slate-strong">
            Belum ada task untuk hari ini
          </p>
          <p className="text-xs font-semibold text-slate-muted">
            Tambahkan aktivitas dari 4 pilar (Digital, Body, Fuel, atau Soul)
            untuk menjaga ritme harianmu.
          </p>
        </div>
      ) : (
        <div className="task-ref-list">
          {visibleTasks.map((task) => (
            <div
              key={task.id}
              className={cn("task-ref-item", task.completed && "done")}
            >
              <button
                type="button"
                className="task-toggle-btn"
                aria-pressed={task.completed}
                onClick={() => toggleTask(task.id)}
              >
                <span className="task-check-circle" aria-hidden="true">
                  {task.completed ? "✓" : ""}
                </span>
                <div className="task-ref-meta">
                  <strong>{task.title}</strong>
                  <span>
                    {PILLAR_LABELS[task.category]} &bull; {task.meta}
                  </span>
                </div>
              </button>

              <button
                type="button"
                className="task-delete-btn"
                aria-label={`Hapus task ${task.title}`}
                onClick={() => deleteTask(task.id)}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
