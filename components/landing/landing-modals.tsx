"use client";

import { useEffect, useRef, useState } from "react";
import { useLanding } from "./landing-context";

function EyeBreakModalContent() {
  const { closeModal, showToast } = useLanding();
  const [seconds, setSeconds] = useState(20);
  const [runId, setRunId] = useState(0);
  const completedRunRef = useRef(-1);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [runId]);

  useEffect(() => {
    if (seconds === 0 && completedRunRef.current !== runId) {
      completedRunRef.current = runId;
      showToast("Jeda mata 20 detik selesai!");
    }
  }, [seconds, runId, showToast]);

  const handleRestart = () => {
    setSeconds(20);
    setRunId((prev) => prev + 1);
  };

  const hintText =
    seconds <= 0
      ? "Selesai! Matamu lebih segar dan siap melanjutkan aktivitas."
      : seconds <= 10
        ? "Bagus! Berkedip perlahan supaya mata kembali lembap dan rileks."
        : "Tarik napas pelan... lihat ke luar jendela atau sudut terjauh ruangan.";

  return (
    <div
      className="modal-backdrop"
      id="eyeModal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="eyeTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div
        className="modal-card modal-narrow"
        style={{ textAlign: "center" }}
      >
        <button
          type="button"
          className="modal-close"
          aria-label="Tutup"
          onClick={closeModal}
        >
          &times;
        </button>
        <span className="pill-tag tag-blue" style={{ marginBottom: "8px" }}>
          Istirahat Mata 20-20-20
        </span>
        <h3 id="eyeTitle" className="modal-title">
          Alihkan Pandanganmu Sebentar
        </h3>
        <p className="modal-sub">
          Lihat benda berjarak jauh selama 20 detik dan berkediplah pelan agar
          mata terasa lebih nyaman.
        </p>

        <div className="eye-countdown-box">
          <div className="eye-number" id="eyeSeconds">
            {seconds}
          </div>
          <div className="progress-track" style={{ marginTop: "12px" }}>
            <div
              className="progress-fill fill-emerald"
              id="eyeProgressFill"
              style={{ width: `${(seconds / 20) * 100}%` }}
            />
          </div>
        </div>

        <p className="eye-hint" id="eyeHintText">
          {hintText}
        </p>

        <div
          style={{
            display: "flex",
            gap: "10px",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            className="btn btn-primary"
            id="restartEyeBtn"
            onClick={handleRestart}
          >
            Ulangi 20 Detik
          </button>
          <button
            type="button"
            className="btn btn-white"
            onClick={closeModal}
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}

export function LandingModals() {
  const { activeModal, toastMessage } = useLanding();

  return (
    <>
      {activeModal === "eye" ? <EyeBreakModalContent /> : null}
      <div
        className={`toast${toastMessage ? " show" : ""}`}
        id="toast"
        role="status"
        aria-live="polite"
      >
        {toastMessage ?? ""}
      </div>
    </>
  );
}
