"use client";

import { useState } from "react";
import type { PillarCategory } from "@/lib/types/dashboard";
import { createTaskSchema } from "@/lib/validators/dashboard";
import { Modal } from "@/components/ui/modal";
import { TactileButton } from "@/components/ui/tactile-button";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { cn, PILLAR_LABELS, PILLAR_LIST } from "@/lib/utils";

interface AddTaskModalProps {
  open: boolean;
  sessionKey: number;
  defaultCategory: PillarCategory;
  onClose: () => void;
}

const PILLAR_CHIP_ACTIVE: Record<PillarCategory, string> = {
  digital: "border-blue-brand bg-blue-tint text-blue-ink",
  body: "border-amber-brand bg-amber-tint text-amber-ink",
  fuel: "border-emerald-brand bg-emerald-tint text-emerald-ink",
  soul: "border-violet-brand bg-violet-tint text-violet-ink",
};

const META_PLACEHOLDER: Record<PillarCategory, string> = {
  digital: "Contoh: 25m atau 2 Sesi",
  body: "Contoh: 15m Peregangan",
  fuel: "Contoh: 2 Gelas atau 500ml",
  soul: "Contoh: 10m Refleksi",
};

interface AddTaskFormProps {
  defaultCategory: PillarCategory;
  onClose: () => void;
}

function AddTaskForm({ defaultCategory, onClose }: AddTaskFormProps) {
  const { addTask } = useDashboard();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<PillarCategory>(defaultCategory);
  const [meta, setMeta] = useState("");
  const [errors, setErrors] = useState<{ title?: string; meta?: string }>({});

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = createTaskSchema.safeParse({
      title,
      category,
      meta,
    });

    if (!parsed.success) {
      const fieldErrors: { title?: string; meta?: string } = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "title" && !fieldErrors.title) {
          fieldErrors.title = issue.message;
        }
        if (field === "meta" && !fieldErrors.meta) {
          fieldErrors.meta = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }

    addTask(parsed.data);
    onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <label
          htmlFor="task-title-input"
          className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-slate-muted"
        >
          Nama Task
        </label>
        <input
          id="task-title-input"
          type="text"
          className="dash-input"
          placeholder="Contoh: Refleksi Malam"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (errors.title) {
              setErrors((prev) => ({ ...prev, title: undefined }));
            }
          }}
          autoFocus
        />
        {errors.title ? (
          <p className="mt-1 text-xs font-bold text-[var(--rose-danger-ink)]">
            {errors.title}
          </p>
        ) : null}
      </div>

      <div>
        <span className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-slate-muted">
          Pilar Kategori
        </span>
        <div
          className="grid grid-cols-4 gap-2"
          role="radiogroup"
          aria-label="Pilih pilar kategori"
        >
          {PILLAR_LIST.map((pillar) => {
            const active = category === pillar;
            return (
              <button
                key={pillar}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setCategory(pillar)}
                className={cn(
                  "rounded-xl border-[1.5px] px-2 py-2 text-xs font-extrabold transition-colors",
                  active
                    ? PILLAR_CHIP_ACTIVE[pillar]
                    : "border-slate-strong/10 bg-dash-canvas text-slate-muted hover:text-slate-strong"
                )}
              >
                {PILLAR_LABELS[pillar]}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label
          htmlFor="task-meta-input"
          className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-slate-muted"
        >
          Durasi / Target
        </label>
        <input
          id="task-meta-input"
          type="text"
          className="dash-input"
          placeholder={META_PLACEHOLDER[category]}
          value={meta}
          onChange={(event) => {
            setMeta(event.target.value);
            if (errors.meta) {
              setErrors((prev) => ({ ...prev, meta: undefined }));
            }
          }}
        />
        {errors.meta ? (
          <p className="mt-1 text-xs font-bold text-[var(--rose-danger-ink)]">
            {errors.meta}
          </p>
        ) : null}
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        <TactileButton variant="outline" onClick={onClose}>
          Batal
        </TactileButton>
        <TactileButton type="submit">Simpan Task</TactileButton>
      </div>
    </form>
  );
}

export function AddTaskModal({
  open,
  sessionKey,
  defaultCategory,
  onClose,
}: AddTaskModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tambah Task Mandiri"
      description="Pilih salah satu dari 4 pilar BeHealth agar ritme harian tetap seimbang."
    >
      {open ? (
        <AddTaskForm
          key={`${sessionKey}-${defaultCategory}`}
          defaultCategory={defaultCategory}
          onClose={onClose}
        />
      ) : null}
    </Modal>
  );
}
