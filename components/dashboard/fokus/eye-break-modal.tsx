"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Eye, RotateCcw } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { TactileButton } from "@/components/ui/tactile-button";

interface EyeBreakModalProps {
  open: boolean;
  sessionKey: number;
  onClose: () => void;
  onComplete: () => void;
}

function EyeBreakBody({
  onClose,
  onComplete,
}: {
  onClose: () => void;
  onComplete: () => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(20);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (secondsLeft <= 0) {
      if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current();
      }
      return;
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const progressPct = Math.round((secondsLeft / 20) * 100);
  const hint =
    secondsLeft === 0
      ? "Selesai! Matamu lebih segar dan Istirahat Mata / Detox tercatat selesai."
      : secondsLeft <= 10
        ? "Bagus! Berkedip perlahan supaya mata kembali lembap dan rileks."
        : "Tarik napas pelan... lihat ke luar jendela atau objek sejauh 6 meter.";

  return (
    <div className="space-y-5 text-center">
      <div className="mx-auto flex h-28 w-28 flex-col items-center justify-center rounded-full border-4 border-blue-brand/30 bg-blue-tint/50">
        <span className="font-display text-4xl font-bold text-slate-strong">
          {secondsLeft}
        </span>
        <span className="text-[11px] font-extrabold uppercase tracking-wide text-blue-ink">
          Detik
        </span>
      </div>

      <div className="h-2.5 w-full overflow-hidden rounded-full bg-dash-canvas">
        <div
          className="h-full rounded-full bg-blue-brand transition-[width] duration-700 ease-linear"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <p className="text-sm font-bold text-slate-body">{hint}</p>

      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
        <TactileButton
          variant="outline"
          onClick={() => {
            completedRef.current = false;
            setSecondsLeft(20);
          }}
        >
          <RotateCcw className="h-4 w-4" />
          <span>Ulangi 20 Detik</span>
        </TactileButton>

        {secondsLeft > 0 ? (
          <TactileButton
            onClick={() => {
              completedRef.current = true;
              setSecondsLeft(0);
              onComplete();
            }}
          >
            <Check className="h-4 w-4" strokeWidth={2.6} />
            <span>Tandai Selesai</span>
          </TactileButton>
        ) : (
          <TactileButton onClick={onClose}>
            <Eye className="h-4 w-4" />
            <span>Kembali ke Ruang Fokus</span>
          </TactileButton>
        )}
      </div>
    </div>
  );
}

export function EyeBreakModal({
  open,
  sessionKey,
  onClose,
  onComplete,
}: EyeBreakModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Jeda Mata 20-20-20"
      description="Setiap 20 menit menatap layar, istirahatkan mata selama 20 detik."
    >
      {open ? (
        <EyeBreakBody
          key={sessionKey}
          onClose={onClose}
          onComplete={onComplete}
        />
      ) : null}
    </Modal>
  );
}
