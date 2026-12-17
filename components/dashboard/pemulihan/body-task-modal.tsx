"use client";

import { useState } from "react";
import type { BodyUnit } from "@/lib/types/dashboard";
import { bodyTaskSchema, type BodyTaskInput } from "@/lib/validators/dashboard";
import { Modal } from "@/components/ui/modal";
import { TactileButton } from "@/components/ui/tactile-button";
import { BODY_UNIT_OPTIONS, cn } from "@/lib/utils";

interface BodyTaskModalProps {
  open: boolean;
  sessionKey: number;
  initialValues?: BodyTaskInput;
  mode: "create" | "edit";
  onClose: () => void;
  onSubmit: (input: BodyTaskInput) => void;
}

function BodyTaskForm({
  initialValues,
  mode,
  onClose,
  onSubmit,
}: {
  initialValues?: BodyTaskInput;
  mode: "create" | "edit";
  onClose: () => void;
  onSubmit: (input: BodyTaskInput) => void;
}) {
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [valueInput, setValueInput] = useState(
    initialValues?.value ? String(initialValues.value) : ""
  );
  const [unit, setUnit] = useState<BodyUnit>(initialValues?.unit ?? "menit");
  const [errors, setErrors] = useState<{ title?: string; value?: string }>({});

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedValue = valueInput.trim() === "" ? NaN : Number(valueInput);
    const parsed = bodyTaskSchema.safeParse({
      title,
      value: parsedValue,
      unit,
    });

    if (!parsed.success) {
      const nextErrors: { title?: string; value?: string } = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "title" && !nextErrors.title) {
          nextErrors.title = issue.message;
        }
        if (field === "value" && !nextErrors.value) {
          nextErrors.value = Number.isNaN(parsedValue)
            ? "Masukkan angka durasi atau repetisi"
            : issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    onSubmit(parsed.data);
    onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <label
          htmlFor="body-title-input"
          className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-slate-muted"
        >
          Nama Aktivitas Body
        </label>
        <input
          id="body-title-input"
          type="text"
          className="dash-input"
          placeholder="Contoh: Berlari, Push-up, atau Peregangan"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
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
        <label
          htmlFor="body-value-input"
          className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-slate-muted"
        >
          Waktu / Repetisi
        </label>
        <div className="flex items-stretch gap-2">
          <input
            id="body-value-input"
            type="number"
            min={1}
            max={1440}
            step={1}
            inputMode="numeric"
            className="dash-input flex-1"
            placeholder={unit === "menit" ? "Contoh: 15" : "Contoh: 20"}
            value={valueInput}
            onChange={(event) => {
              setValueInput(event.target.value);
              if (errors.value) {
                setErrors((prev) => ({ ...prev, value: undefined }));
              }
            }}
          />

          <div
            className="body-unit-group"
            role="radiogroup"
            aria-label="Pilih satuan waktu atau repetisi"
          >
            {BODY_UNIT_OPTIONS.map((option) => {
              const active = unit === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setUnit(option.key)}
                  className={cn("body-unit-btn", active && "active")}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
        {errors.value ? (
          <p className="mt-1 text-xs font-bold text-[var(--rose-danger-ink)]">
            {errors.value}
          </p>
        ) : null}
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        <TactileButton variant="outline" onClick={onClose}>
          Batal
        </TactileButton>
        <TactileButton type="submit">
          {mode === "edit" ? "Simpan Perubahan" : "Tambah Aktivitas"}
        </TactileButton>
      </div>
    </form>
  );
}

export function BodyTaskModal({
  open,
  sessionKey,
  initialValues,
  mode,
  onClose,
  onSubmit,
}: BodyTaskModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === "edit" ? "Edit Aktivitas Body" : "Tambah Aktivitas Body"}
      description="Masukkan aktivitas gerak beserta angka durasi (menit) atau repetisi (rep)."
    >
      {open ? (
        <BodyTaskForm
          key={`${sessionKey}-${mode}`}
          initialValues={initialValues}
          mode={mode}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      ) : null}
    </Modal>
  );
}
