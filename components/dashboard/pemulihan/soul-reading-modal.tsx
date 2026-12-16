"use client";

import { useState } from "react";
import type { SoulReadingType } from "@/lib/types/dashboard";
import {
  soulReadingSchema,
  type SoulReadingInput,
} from "@/lib/validators/dashboard";
import { Modal } from "@/components/ui/modal";
import { TactileButton } from "@/components/ui/tactile-button";
import { cn, SOUL_READING_OPTIONS } from "@/lib/utils";

interface SoulReadingModalProps {
  open: boolean;
  sessionKey: number;
  defaultType: SoulReadingType;
  initialValues?: SoulReadingInput;
  mode: "create" | "edit";
  onClose: () => void;
  onSubmit: (input: SoulReadingInput) => void;
}

function SoulReadingForm({
  defaultType,
  initialValues,
  mode,
  onClose,
  onSubmit,
}: {
  defaultType: SoulReadingType;
  initialValues?: SoulReadingInput;
  mode: "create" | "edit";
  onClose: () => void;
  onSubmit: (input: SoulReadingInput) => void;
}) {
  const [readingType, setReadingType] = useState<SoulReadingType>(
    initialValues?.readingType ?? defaultType
  );
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [pagesInput, setPagesInput] = useState(
    initialValues?.pages ? String(initialValues.pages) : ""
  );
  const [errors, setErrors] = useState<{ title?: string; pages?: string }>({});

  const activeOption =
    SOUL_READING_OPTIONS.find((item) => item.key === readingType) ??
    SOUL_READING_OPTIONS[0];

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedPages = pagesInput.trim() === "" ? NaN : Number(pagesInput);
    const parsed = soulReadingSchema.safeParse({
      readingType,
      title,
      pages: parsedPages,
    });

    if (!parsed.success) {
      const nextErrors: { title?: string; pages?: string } = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "title" && !nextErrors.title) {
          nextErrors.title = issue.message;
        }
        if (field === "pages" && !nextErrors.pages) {
          nextErrors.pages = Number.isNaN(parsedPages)
            ? "Masukkan jumlah halaman yang dibaca"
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
        <span className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-slate-muted">
          Pilih Kategori Bacaan
        </span>
        <div
          className="grid grid-cols-3 gap-2"
          role="radiogroup"
          aria-label="Kategori bacaan Soul"
        >
          {SOUL_READING_OPTIONS.map((option) => {
            const active = readingType === option.key;
            return (
              <button
                key={option.key}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setReadingType(option.key)}
                className={cn(
                  "rounded-xl border-[1.5px] px-2.5 py-2 text-xs font-extrabold transition-colors",
                  active
                    ? "border-violet-brand bg-violet-tint text-violet-ink"
                    : "border-slate-strong/10 bg-dash-canvas text-slate-muted hover:text-slate-strong"
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label
          htmlFor="soul-title-input"
          className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-slate-muted"
        >
          Judul {activeOption.label}
        </label>
        <input
          id="soul-title-input"
          type="text"
          className="dash-input"
          placeholder={activeOption.placeholder}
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
          htmlFor="soul-pages-input"
          className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-slate-muted"
        >
          Jumlah Halaman Dibaca
        </label>
        <input
          id="soul-pages-input"
          type="number"
          min={1}
          max={2000}
          step={1}
          inputMode="numeric"
          className="dash-input"
          placeholder="Contoh: 10"
          value={pagesInput}
          onChange={(event) => {
            setPagesInput(event.target.value);
            if (errors.pages) setErrors((prev) => ({ ...prev, pages: undefined }));
          }}
        />
        {errors.pages ? (
          <p className="mt-1 text-xs font-bold text-[var(--rose-danger-ink)]">
            {errors.pages}
          </p>
        ) : null}
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        <TactileButton variant="outline" onClick={onClose}>
          Batal
        </TactileButton>
        <TactileButton type="submit">
          {mode === "edit" ? "Simpan Perubahan" : "Catat Bacaan"}
        </TactileButton>
      </div>
    </form>
  );
}

export function SoulReadingModal({
  open,
  sessionKey,
  defaultType,
  initialValues,
  mode,
  onClose,
  onSubmit,
}: SoulReadingModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === "edit" ? "Edit Bacaan Soul" : "Catat Bacaan Soul"}
      description="Pilih jenis bacaan, tulis judulnya, dan masukkan jumlah halaman yang selesai dibaca."
    >
      {open ? (
        <SoulReadingForm
          key={`${sessionKey}-${defaultType}-${mode}`}
          defaultType={defaultType}
          initialValues={initialValues}
          mode={mode}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      ) : null}
    </Modal>
  );
}
