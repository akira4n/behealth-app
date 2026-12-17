"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil, Plus, Trash2 } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { TactileButton } from "@/components/ui/tactile-button";
import { BodyTaskModal } from "@/components/dashboard/pemulihan/body-task-modal";
import { BodyHistoryTable } from "@/components/dashboard/pemulihan/body-history-table";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { cn } from "@/lib/utils";
import type { DashboardTask } from "@/lib/types/dashboard";

function extractBodyInitialValues(task: DashboardTask) {
  if (task.bodyMetric) {
    return {
      title: task.title,
      value: task.bodyMetric.value,
      unit: task.bodyMetric.unit,
    };
  }
  const match = task.meta.match(/(\d+)/);
  const value = match ? Number(match[1]) : 15;
  const unit = task.meta.toLowerCase().includes("rep")
    ? ("rep" as const)
    : ("menit" as const);
  return { title: task.title, value, unit };
}

export function BodyView() {
  const { tasks, addBodyTask, editBodyTask, toggleTask, deleteTask } =
    useDashboard();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingTask, setEditingTask] = useState<DashboardTask | null>(null);
  const [sessionKey, setSessionKey] = useState(0);

  const bodyTasks = tasks.filter((task) => task.category === "body");

  function openCreate() {
    setModalMode("create");
    setEditingTask(null);
    setSessionKey((prev) => prev + 1);
    setModalOpen(true);
  }

  function openEdit(task: DashboardTask) {
    setModalMode("edit");
    setEditingTask(task);
    setSessionKey((prev) => prev + 1);
    setModalOpen(true);
  }

  return (
    <div className="space-y-5">
      <GlassCard className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-strong">
              Aktivitas Gerak &amp; Tubuh Hari Ini
            </h3>
            <p className="mt-1 text-sm font-semibold text-slate-muted">
              Tambah, edit, hapus, dan centang aktivitas Body milikmu sendiri.
              Aktivitas yang selesai otomatis tercatat di Beranda dan tabel
              riwayat di bawah.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-strong/15 bg-white px-3 py-2 text-xs font-extrabold text-slate-strong transition-colors hover:bg-dash-canvas"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Beranda</span>
            </Link>
            <TactileButton
              className="px-3.5 py-2 text-xs"
              onClick={openCreate}
            >
              <Plus className="h-4 w-4" strokeWidth={2.6} />
              <span>Tambah Task Body</span>
            </TactileButton>
          </div>
        </div>

        {bodyTasks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-strong/15 bg-dash-canvas/60 px-4 py-8 text-center">
            <p className="text-sm font-extrabold text-slate-strong">
              Belum ada aktivitas Body hari ini
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-muted">
              Tambahkan peregangan, jalan santai, atau olahraga ringanmu lewat
              tombol di atas.
            </p>
          </div>
        ) : (
          <div className="pemulihan-list">
            {bodyTasks.map((task) => (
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
                    <span>Body &bull; {task.meta}</span>
                  </div>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    className="task-icon-btn"
                    aria-label={`Edit task ${task.title}`}
                    onClick={() => openEdit(task)}
                  >
                    <Pencil className="h-4 w-4" />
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
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      <BodyHistoryTable />

      <BodyTaskModal
        open={modalOpen}
        sessionKey={sessionKey}
        mode={modalMode}
        initialValues={
          editingTask ? extractBodyInitialValues(editingTask) : undefined
        }
        onClose={() => setModalOpen(false)}
        onSubmit={(input) => {
          if (modalMode === "edit" && editingTask) {
            editBodyTask(editingTask.id, input);
          } else {
            addBodyTask(input);
          }
        }}
      />
    </div>
  );
}
