"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLanding, type PillarTab } from "./landing-context";

const AUTO_NEXT_MS = 5000;
const RING_RADIUS = 20;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

interface PillarShowcaseItem {
  key: PillarTab;
  accent: "digital" | "body" | "fuel" | "soul";
  name: string;
  category: string;
  description: string;
  icon: ReactNode;
}

const PILLAR_ITEMS: PillarShowcaseItem[] = [
  {
    key: "mata",
    accent: "digital",
    name: "Digital",
    category: "Fokus & Mata",
    description:
      "Atur sesi fokus dan jeda mata berkala sesuai ritmemu (10, 15, hingga 45 menit) agar layar tidak bikin mata cepat perih.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M2.5 12C4.8 7.8 8.2 6 12 6C15.8 6 19.2 7.8 21.5 12C19.2 16.2 15.8 18 12 18C8.2 18 4.8 16.2 2.5 12Z"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="3" fill="currentColor" />
      </svg>
    ),
  },
  {
    key: "tubuh",
    accent: "body",
    name: "Body",
    category: "Gerak Tubuh",
    description:
      "Lepas pegal setelah duduk lama lewat pilihan peregangan 5 menit hingga olahraga ringan yang fleksibel.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M13.5 3L6 13.5H11.5L10 21L18 10.5H12.5L13.5 3Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    key: "nutrisi",
    accent: "fuel",
    name: "Fuel",
    category: "Air & Nutrisi",
    description:
      "Catat asupan air minum dan kebiasaan makan tinggi protein dalam sekali ketuk supaya energi stabil seharian.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3.5C12 3.5 6 10.5 6 14.5C6 18 8.7 20.5 12 20.5C15.3 20.5 18 18 18 14.5C18 10.5 12 3.5 12 3.5Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    key: "pikiran",
    accent: "soul",
    name: "Soul",
    category: "Tenangkan Pikiran",
    description:
      "Tutup hari dengan kepala lebih lega lewat kebiasaan baca 10 menit atau 1 kalimat refleksi pribadi sebelum tidur.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3C13.2 8.8 15.2 10.8 21 12C15.2 13.2 13.2 15.2 12 21C10.8 15.2 8.8 13.2 3 12C8.8 10.8 10.8 8.8 12 3Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
];

export function PillarsShowcaseSection() {
  const { activeTab, setActiveTab } = useLanding();
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [cycleKey, setCycleKey] = useState(0);

  const isPaused = isManuallyPaused || isHoverPaused;
  const remainingMsRef = useRef(AUTO_NEXT_MS);
  const startedAtRef = useRef(0);
  const lastCycleIdRef = useRef(`${activeTab}-0`);

  const activeIdx = Math.max(
    0,
    PILLAR_ITEMS.findIndex((item) => item.key === activeTab)
  );
  const activeItem = PILLAR_ITEMS[activeIdx] ?? PILLAR_ITEMS[0];

  useEffect(() => {
    const cycleId = `${activeTab}-${cycleKey}`;
    if (lastCycleIdRef.current !== cycleId) {
      lastCycleIdRef.current = cycleId;
      remainingMsRef.current = AUTO_NEXT_MS;
    }

    if (isPaused) return;

    startedAtRef.current = Date.now();
    const timer = setTimeout(() => {
      const idx = PILLAR_ITEMS.findIndex((item) => item.key === activeTab);
      const nextItem = PILLAR_ITEMS[(idx + 1) % PILLAR_ITEMS.length];
      setActiveTab(nextItem.key);
    }, Math.max(50, remainingMsRef.current));

    return () => {
      clearTimeout(timer);
      const elapsed = Date.now() - startedAtRef.current;
      remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
    };
  }, [activeTab, isPaused, cycleKey, setActiveTab]);

  const handleSelectPillar = (key: PillarTab) => {
    setActiveTab(key);
    setCycleKey((prev) => prev + 1);
  };

  return (
    <section id="fitur" className="section section-surface">
      <div className="wrap">
        <div className="section-head-center">
          <h2>Satu tempat untuk menjaga ritme harimu</h2>
          <p>
            Pilih kebiasaan ringanmu hari ini—langsung klik tanpa bingung.
          </p>
        </div>

        <div className={`pillars-split-card${isPaused ? " is-paused" : ""}`}>
          {/* Left Column: Compact Header Bar + Vertical Expandable Pillar List */}
          <div className="pillars-left-col">
            <div className="pillars-bar-head">
              <div className="pillars-bar-meta">
                <span className="pillars-bar-label">4 Pilar Ritme</span>
              </div>

              <button
                type="button"
                className="pillars-pause-btn"
                aria-pressed={isManuallyPaused}
                aria-label={
                  isManuallyPaused
                    ? "Lanjutkan rotasi otomatis"
                    : "Jeda rotasi otomatis"
                }
                title={
                  isManuallyPaused
                    ? "Lanjutkan rotasi otomatis"
                    : "Jeda rotasi otomatis"
                }
                onClick={() => setIsManuallyPaused((prev) => !prev)}
              >
                {isManuallyPaused ? (
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M8 5.5v13l10.5-6.5L8 5.5z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <rect x="6.5" y="5.5" width="4" height="13" rx="1.2" />
                    <rect x="13.5" y="5.5" width="4" height="13" rx="1.2" />
                  </svg>
                )}
              </button>
            </div>

            <div
              className="pillars-accordion-list"
              role="tablist"
              aria-label="Pilih pilar kebiasaan"
            >
              {PILLAR_ITEMS.map((item) => {
                const isActive = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`preview-${item.key}`}
                    className={`pillar-row-btn pillar-accent-${item.accent}${
                      isActive ? " active" : ""
                    }`}
                    onClick={() => handleSelectPillar(item.key)}
                  >
                    <span className="pillar-row-top">
                      <span className="pillar-row-left">
                        <span className="pillar-icon-wrap">
                          {isActive ? (
                            <svg
                              key={`${item.key}-${cycleKey}`}
                              className="pillar-timer-ring"
                              viewBox="0 0 44 44"
                              fill="none"
                              aria-hidden="true"
                            >
                              <circle
                                className="pillar-timer-track"
                                cx="22"
                                cy="22"
                                r={RING_RADIUS}
                                strokeWidth="2.5"
                              />
                              <circle
                                className="pillar-timer-progress"
                                cx="22"
                                cy="22"
                                r={RING_RADIUS}
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeDasharray={RING_CIRCUMFERENCE}
                                strokeDashoffset={RING_CIRCUMFERENCE}
                              />
                            </svg>
                          ) : null}
                          <span className="pillar-row-icon">{item.icon}</span>
                        </span>
                        <strong className="pillar-row-name">{item.name}</strong>
                      </span>
                      <span className="pillar-row-sub">{item.category}</span>
                    </span>

                    <span className="pillar-row-expand" aria-hidden={!isActive}>
                      <span className="pillar-row-expand-inner">
                        <span className="pillar-row-desc">
                          {item.description}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Dashboard Feature Card Preview Stage (TBD) */}
          <div
            className={`pillars-right-stage stage-accent-${activeItem.accent}`}
            role="tabpanel"
            id={`preview-${activeItem.key}`}
            aria-label={`Pratinjau fitur ${activeItem.name}`}
            onMouseEnter={() => setIsHoverPaused(true)}
            onMouseLeave={() => setIsHoverPaused(false)}
          >
            <div className="pillars-tbd-card">
              <span className="pillars-tbd-icon">{activeItem.icon}</span>
              <span className="pillars-tbd-badge">TBD</span>
              <h3>
                {activeItem.name} &mdash; {activeItem.category}
              </h3>
              <p>
                Pratinjau card fitur asli dari Dashboard BeHealth akan
                ditampilkan di sini setelah modul dashboard selesai dibuat.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
