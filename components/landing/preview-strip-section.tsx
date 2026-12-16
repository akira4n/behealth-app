"use client";

import { useState } from "react";
import { useLanding } from "./landing-context";

type PeekPillar = "digital" | "body" | "fuel" | "soul";

const PILLARS: { key: PeekPillar; label: string; dotClass: string }[] = [
  { key: "digital", label: "Digital", dotClass: "dot-digital" },
  { key: "body", label: "Body", dotClass: "dot-body" },
  { key: "fuel", label: "Fuel", dotClass: "dot-fuel" },
  { key: "soul", label: "Soul", dotClass: "dot-soul" },
];

export function PreviewStripSection() {
  const { openModal } = useLanding();
  const [checked, setChecked] = useState<Record<PeekPillar, boolean>>({
    digital: true,
    body: true,
    fuel: false,
    soul: false,
  });

  const activeCount = Object.values(checked).filter(Boolean).length;

  const badgeText =
    activeCount >= 4
      ? "4/4 Sempurna!"
      : activeCount >= 2
        ? `${activeCount}/4 Aman`
        : "Mode Santai";

  const badgeClass =
    activeCount >= 4
      ? "badge-amber"
      : activeCount >= 2
        ? "badge-emerald"
        : "badge-paper";

  const barFillClass = activeCount === 4 ? "fill-amber" : "fill-emerald";

  const togglePillar = (key: PeekPillar) => {
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section
      id="pratinjau"
      className="preview-strip-section"
      aria-label="Apa itu BeHealth"
    >
      <div className="wrap">
        <div className="preview-strip-head">
          <h2>Apa itu BeHealth?</h2>
          <p className="preview-strip-desc">
            BeHealth adalah pendamping ritme sehat harian berbasis web untuk
            kamu yang aktif di depan layar—menggabungkan jeda mata, gerak
            ringan, hidrasi, dan ketenangan pikiran agar tetap konsisten tanpa
            terasa berat.
          </p>
        </div>

        <div className="hero-cards-peek">
          {/* Left Card: Eye Break 20s */}
          <button
            type="button"
            className="peek-card peek-left"
            onClick={() => openModal("eye")}
          >
            <div className="peek-card-head">
              <span className="pill-tag tag-blue">Fokus &amp; Mata</span>
            </div>
            <strong className="peek-card-title">Jeda Mata 20 Detik</strong>
            <div className="peek-eye-readout">00:20</div>
            <div className="progress-track peek-mini-track">
              <div
                className="progress-fill fill-emerald"
                style={{ width: "80%" }}
              />
            </div>
            <span className="peek-card-sub">
              Istirahatkan mata tiap 20 menit
            </span>
          </button>

          {/* Center Card: Daily Rhythm 4 Pillars */}
          <div className="peek-card peek-center">
            <div className="peek-card-head">
              <strong className="peek-card-title">Ritme Hari Ini</strong>
              <span className={`status-badge ${badgeClass}`} id="heroPeekBadge">
                {badgeText}
              </span>
            </div>

            <div
              className="peek-checklist"
              role="group"
              aria-label="Checklist kebiasaan harian"
            >
              {PILLARS.map((p) => {
                const isActive = checked[p.key];
                return (
                  <button
                    key={p.key}
                    type="button"
                    className={`peek-check-item${isActive ? " active" : ""}`}
                    data-peek-pillar={p.key}
                    aria-pressed={isActive}
                    onClick={() => togglePillar(p.key)}
                  >
                    <span className={`peek-dot ${p.dotClass}`} />
                    <span className="peek-name">{p.label}</span>
                    <span className="peek-tick" aria-hidden="true">
                      &#10003;
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="progress-card peek-progress-box">
              <div className="progress-track">
                <div
                  className={`progress-fill ${barFillClass}`}
                  id="heroPeekBar"
                  style={{ width: `${activeCount * 25}%` }}
                >
                  <span className="progress-star" aria-hidden="true">
                    &#9733;
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Card: Shareable Story Achievement Preview */}
          <a
            href="#bagikan"
            className="peek-card peek-right"
            aria-label="Lihat Story pencapaian BeHealth"
          >
            <div className="peek-story-mock">
              <div className="peek-story-head">
                <strong>BeHealth</strong>
                <span className="pill-tag tag-amber">Hari Sempurna</span>
              </div>
              <div className="peek-story-big">12 Hari Seimbang</div>
              <div className="peek-story-stats">
                <div>
                  <small>Fokus</small>
                  <strong>45m</strong>
                </div>
                <div>
                  <small>Gerak</small>
                  <strong>30m</strong>
                </div>
                <div>
                  <small>Air</small>
                  <strong>2L</strong>
                </div>
                <div>
                  <small>Baca</small>
                  <strong>10m</strong>
                </div>
              </div>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
