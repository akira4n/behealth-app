"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { SoulHistoryTable } from "@/components/dashboard/pemulihan/soul-history-table";
import { SoulReadingModal } from "@/components/dashboard/pemulihan/soul-reading-modal";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { SOUL_READING_LABELS, SOUL_READING_OPTIONS } from "@/lib/utils";
import type { DashboardTask, SoulReadingType } from "@/lib/types/dashboard";

const SOUL_CATEGORY_ART: Record<SoulReadingType, string> = {
  buku: "/images/soul/buku.png",
  kitab_suci: "/images/soul/kitab-suci.png",
  artikel: "/images/soul/artikel.png",
};

export function SoulView() {
  const { tasks, addSoulReading, editSoulReading, deleteTask } = useDashboard();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [defaultType, setDefaultType] = useState<SoulReadingType>("buku");
  const [editingTask, setEditingTask] = useState<DashboardTask | null>(null);
  const [sessionKey, setSessionKey] = useState(0);

  const soulTasks = tasks.filter((task) => task.category === "soul");

  function openCreate(type: SoulReadingType) {
    setModalMode("create");
    setDefaultType(type);
    setEditingTask(null);
    setSessionKey((prev) => prev + 1);
    setModalOpen(true);
  }

  function openEdit(task: DashboardTask) {
    setModalMode("edit");
    setDefaultType(task.soulReading?.readingType ?? "buku");
    setEditingTask(task);
    setSessionKey((prev) => prev + 1);
    setModalOpen(true);
  }

  return (
    <div className="space-y-5">
      <GlassCard className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-strong">
              Kategori Bacaan Soul
            </h3>
            <p className="mt-1 text-sm font-semibold text-slate-muted">
              Pilih salah satu kategori (Buku, Kitab Suci, atau Artikel) untuk
              mengisi judul dan jumlah halaman yang dibaca.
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

        <div className="soul-category-grid">
          {SOUL_READING_OPTIONS.map((option) => (
            <button
              key={option.key}
              type="button"
              className="soul-category-card"
              onClick={() => openCreate(option.key)}
            >
              <span className="soul-cat-art" aria-hidden="true">
                <Image
                  src={SOUL_CATEGORY_ART[option.key]}
                  alt=""
                  width={64}
                  height={64}
                  className="soul-cat-img"
                />
              </span>
              <strong>{option.label}</strong>
              <span>{option.description}</span>
            </button>
          ))}
        </div>

        <div className="space-y-2.5 border-t border-slate-strong/10 pt-4">
          <span className="block text-xs font-extrabold uppercase tracking-wide text-slate-muted">
            Catatan Bacaan Hari Ini
          </span>

          {soulTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-strong/15 bg-dash-canvas/60 px-4 py-7 text-center">
              <p className="text-sm font-extrabold text-slate-strong">
                Belum ada bacaan Soul hari ini
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-muted">
                Tekan kategori Buku, Kitab Suci, atau Artikel di atas untuk
                membuka form catatan bacaan.
              </p>
            </div>
          ) : (
            <div className="pemulihan-list">
              {soulTasks.map((task) => (
                <div key={task.id} className="task-ref-item done">
                  <div className="task-record-row">
                    <span className="task-check-circle" aria-hidden="true">
                      ✓
                    </span>
                    <div className="task-ref-meta">
                      <strong>{task.title}</strong>
                      <span className="inline-flex flex-wrap items-center gap-1.5">
                        {task.soulReading ? (
                          <span className="cal-pillar-pill pillar-soul">
                            {SOUL_READING_LABELS[task.soulReading.readingType]}
                          </span>
                        ) : null}
                        <span>
                          {task.soulReading
                            ? `${task.soulReading.pages} Halaman`
                            : task.meta}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      className="task-icon-btn"
                      aria-label={`Edit bacaan ${task.title}`}
                      onClick={() => openEdit(task)}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="task-delete-btn"
                      aria-label={`Hapus bacaan ${task.title}`}
                      onClick={() => deleteTask(task.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </GlassCard>

      <SoulHistoryTable />

      <SoulReadingModal
        open={modalOpen}
        sessionKey={sessionKey}
        defaultType={defaultType}
        mode={modalMode}
        initialValues={
          editingTask?.soulReading
            ? {
                readingType: editingTask.soulReading.readingType,
                title: editingTask.title,
                pages: editingTask.soulReading.pages,
              }
            : undefined
        }
        onClose={() => setModalOpen(false)}
        onSubmit={(input) => {
          if (modalMode === "edit" && editingTask) {
            editSoulReading(editingTask.id, input);
          } else {
            addSoulReading(input);
          }
        }}
      />
    </div>
  );
}
