"use client";

import { useState, type DragEvent, type FormEvent } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Kanban,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { TactileButton } from "@/components/ui/tactile-button";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import type { KanbanStatus } from "@/lib/types/dashboard";
import { cn } from "@/lib/utils";
import { kanbanCardSchema } from "@/lib/validators/dashboard";

const KANBAN_COLUMNS: readonly {
  key: KanbanStatus;
  label: string;
  emptyText: string;
  dotClass: string;
  prevStatus: KanbanStatus | null;
  nextStatus: KanbanStatus | null;
}[] = [
  {
    key: "todo",
    label: "To Do",
    emptyText: "Belum ada tugas. Tambahkan di atas.",
    dotClass: "kanban-dot-todo",
    prevStatus: null,
    nextStatus: "in_progress",
  },
  {
    key: "in_progress",
    label: "In Progress",
    emptyText: "Geser tugas ke sini saat mulai dikerjakan.",
    dotClass: "kanban-dot-progress",
    prevStatus: "todo",
    nextStatus: "done",
  },
  {
    key: "done",
    label: "Done",
    emptyText: "Tugas selesai akan tampil di sini.",
    dotClass: "kanban-dot-done",
    prevStatus: "in_progress",
    nextStatus: null,
  },
];

export function FocusKanbanBoard() {
  const {
    kanbanCards,
    addKanbanCard,
    moveKanbanCard,
    editKanbanCard,
    deleteKanbanCard,
    clearDoneKanbanCards,
  } = useDashboard();

  const [newTitle, setNewTitle] = useState("");
  const [addError, setAddError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [editError, setEditError] = useState<string | null>(null);

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<KanbanStatus | null>(null);

  function handleAddSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = kanbanCardSchema.safeParse({ title: newTitle });
    if (!parsed.success) {
      setAddError(parsed.error.issues[0]?.message ?? "Periksa judul tugas");
      return;
    }

    addKanbanCard(parsed.data.title);
    setNewTitle("");
    setAddError(null);
  }

  function startEdit(cardId: string, currentTitle: string) {
    setEditingId(cardId);
    setEditDraft(currentTitle);
    setEditError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditDraft("");
    setEditError(null);
  }

  function handleSaveEdit(cardId: string) {
    const parsed = kanbanCardSchema.safeParse({ title: editDraft });
    if (!parsed.success) {
      setEditError(parsed.error.issues[0]?.message ?? "Periksa judul tugas");
      return;
    }

    editKanbanCard(cardId, parsed.data.title);
    cancelEdit();
  }

  function handleDragStart(event: DragEvent<HTMLDivElement>, cardId: string) {
    setDraggingId(cardId);
    event.dataTransfer.setData("text/plain", cardId);
    event.dataTransfer.effectAllowed = "move";
  }

  function handleDragOver(
    event: DragEvent<HTMLDivElement>,
    colKey: KanbanStatus
  ) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (dragOverCol !== colKey) {
      setDragOverCol(colKey);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>, colKey: KanbanStatus) {
    event.preventDefault();
    const droppedId = event.dataTransfer.getData("text/plain") || draggingId;
    if (droppedId) {
      moveKanbanCard(droppedId, colKey);
    }
    setDraggingId(null);
    setDragOverCol(null);
  }

  function handleDragEnd() {
    setDraggingId(null);
    setDragOverCol(null);
  }

  return (
    <GlassCard className="kanban-board-card">
      <div className="kanban-board-head">
        <div className="flex items-center gap-2.5">
          <span className="kanban-head-icon" aria-hidden="true">
            <Kanban className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-slate-strong">
              Papan Fokus
            </h3>
            <p className="text-xs font-semibold text-slate-muted">
              Kelola target kerjaanmu — tarik kartu atau pakai panah untuk pindah
              kolom.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleAddSubmit} className="kanban-add-form" noValidate>
        <div className="min-w-0 flex-1">
          <input
            type="text"
            value={newTitle}
            maxLength={80}
            onChange={(event) => {
              setNewTitle(event.target.value);
              if (addError) setAddError(null);
            }}
            placeholder="Tambah tugas baru ke To Do..."
            aria-label="Judul tugas baru"
            aria-invalid={Boolean(addError)}
            className="dash-input"
          />
          {addError ? (
            <p className="mt-1 text-xs font-extrabold text-amber-ink">
              {addError}
            </p>
          ) : null}
        </div>
        <TactileButton type="submit" className="shrink-0 px-4 py-2.5 text-xs">
          <Plus className="h-4 w-4" strokeWidth={2.6} />
          <span>Tambah</span>
        </TactileButton>
      </form>

      <div className="kanban-columns-grid">
        {KANBAN_COLUMNS.map((col) => {
          const cards = kanbanCards.filter((card) => card.status === col.key);
          const isDropTarget = dragOverCol === col.key;

          return (
            <div
              key={col.key}
              className={cn(
                "kanban-column",
                `kanban-col-${col.key}`,
                isDropTarget && "is-drag-over"
              )}
              onDragOver={(event) => handleDragOver(event, col.key)}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                  setDragOverCol((prev) => (prev === col.key ? null : prev));
                }
              }}
              onDrop={(event) => handleDrop(event, col.key)}
            >
              <div className="kanban-col-header">
                <div className="flex items-center gap-2">
                  <span
                    className={cn("kanban-col-dot", col.dotClass)}
                    aria-hidden="true"
                  />
                  <h4>{col.label}</h4>
                  <span className="kanban-col-count">{cards.length}</span>
                </div>

                {col.key === "done" && cards.length > 0 ? (
                  <button
                    type="button"
                    className="kanban-clear-btn"
                    onClick={clearDoneKanbanCards}
                  >
                    Bersihkan
                  </button>
                ) : null}
              </div>

              <div className="kanban-card-list">
                {cards.length === 0 ? (
                  <p className="kanban-empty-note">{col.emptyText}</p>
                ) : (
                  cards.map((card) => {
                    const isEditing = editingId === card.id;
                    const isDragging = draggingId === card.id;

                    return (
                      <div
                        key={card.id}
                        draggable={!isEditing}
                        onDragStart={(event) => handleDragStart(event, card.id)}
                        onDragEnd={handleDragEnd}
                        className={cn(
                          "kanban-item",
                          card.status === "done" && "is-done",
                          isDragging && "is-dragging"
                        )}
                      >
                        {isEditing ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={editDraft}
                              maxLength={80}
                              autoFocus
                              onChange={(event) => {
                                setEditDraft(event.target.value);
                                if (editError) setEditError(null);
                              }}
                              onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                  event.preventDefault();
                                  handleSaveEdit(card.id);
                                } else if (event.key === "Escape") {
                                  cancelEdit();
                                }
                              }}
                              aria-label="Edit judul tugas"
                              className="dash-input py-1.5 text-xs"
                            />
                            {editError ? (
                              <p className="text-[11px] font-extrabold text-amber-ink">
                                {editError}
                              </p>
                            ) : null}
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                className="kanban-icon-btn"
                                onClick={cancelEdit}
                                aria-label="Batal edit"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                className="kanban-icon-btn is-confirm"
                                onClick={() => handleSaveEdit(card.id)}
                                aria-label="Simpan edit"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="kanban-item-top">
                              <span
                                className="kanban-drag-grip"
                                aria-hidden="true"
                              >
                                <GripVertical className="h-3.5 w-3.5" />
                              </span>
                              <p className="kanban-item-title">{card.title}</p>
                            </div>

                            <div className="kanban-item-actions">
                              <div className="flex items-center gap-1">
                                {col.prevStatus ? (
                                  <button
                                    type="button"
                                    className="kanban-icon-btn"
                                    onClick={() =>
                                      moveKanbanCard(card.id, col.prevStatus!)
                                    }
                                    aria-label={`Pindahkan ${card.title} ke kiri`}
                                    title="Pindah ke kolom sebelumnya"
                                  >
                                    <ChevronLeft className="h-3.5 w-3.5" />
                                  </button>
                                ) : null}
                                {col.nextStatus ? (
                                  <button
                                    type="button"
                                    className="kanban-icon-btn"
                                    onClick={() =>
                                      moveKanbanCard(card.id, col.nextStatus!)
                                    }
                                    aria-label={`Pindahkan ${card.title} ke kanan`}
                                    title="Pindah ke kolom berikutnya"
                                  >
                                    <ChevronRight className="h-3.5 w-3.5" />
                                  </button>
                                ) : null}
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  className="kanban-icon-btn"
                                  onClick={() => startEdit(card.id, card.title)}
                                  aria-label={`Edit ${card.title}`}
                                  title="Edit judul"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  className="kanban-icon-btn is-danger"
                                  onClick={() => deleteKanbanCard(card.id)}
                                  aria-label={`Hapus ${card.title}`}
                                  title="Hapus tugas"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
