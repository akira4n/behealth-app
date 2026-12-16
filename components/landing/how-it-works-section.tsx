"use client";

import { useState } from "react";
import { useLanding } from "./landing-context";

type ShareMode = "weekly" | "daily";

interface StoryPillarRow {
  key: "digital" | "body" | "fuel" | "soul";
  label: string;
  values: string[];
}

interface StoryTemplateData {
  heading: string;
  streak: string;
  pillars: StoryPillarRow[];
  privateNote: string;
}

const STORY_DATA: Record<ShareMode, StoryTemplateData> = {
  weekly: {
    heading: "Pencapaian Minggu Ini",
    streak: "12 Hari",
    pillars: [
      { key: "digital", label: "Digital", values: ["120m fokus"] },
      { key: "body", label: "Body", values: ["560m / 7x olahraga"] },
      { key: "fuel", label: "Fuel", values: ["14L Air / 21x Makan Sehat"] },
      {
        key: "soul",
        label: "Soul",
        values: ["2x Baca Buku", "4x Baca Kitab Suci", "1x Baca Artikel"],
      },
    ],
    privateNote:
      "Minggu ini tidur jauh lebih nyenyak karena rutin jeda layar sebelum malam.",
  },
  daily: {
    heading: "Pencapaian Hari Ini",
    streak: "12 Hari",
    pillars: [
      { key: "digital", label: "Digital", values: ["45m fokus"] },
      { key: "body", label: "Body", values: ["30m / 1x olahraga"] },
      { key: "fuel", label: "Fuel", values: ["2L Air / 3x Makan Sehat"] },
      {
        key: "soul",
        label: "Soul",
        values: ["1x Baca Buku", "1x Baca Kitab Suci"],
      },
    ],
    privateNote: "Lebih tenang karena berhenti scroll sebelum tidur.",
  },
};

export function HowItWorksSection() {
  const { showToast } = useLanding();
  const [shareMode, setShareMode] = useState<ShareMode>("weekly");
  const [hideSecretNote, setHideSecretNote] = useState(false);

  const activeStory = STORY_DATA[shareMode];

  const handlePrivacyToggle = (checked: boolean) => {
    setHideSecretNote(checked);
    showToast(
      checked
        ? "Catatan pribadi disembunyikan dari pratinjau."
        : "Catatan pribadi ditampilkan kembali."
    );
  };

  return (
    <section id="cara-kerja" className="section">
      <div className="wrap">
        {/* Row A: Visual Left, Copy Right */}
        <div className="feature-row">
          <div className="feature-visual">
            <div
              className="streak-cards-deck"
              role="group"
              aria-label="Kartu Streak dan Tiket Istirahat BeHealth"
            >
              {/* Front-Left Card: Fire Gradient — Keep the Streak Alive */}
              <div className="streak-deck-card card-fire">
                <div className="deck-card-head">
                  <h3>Keep the Streak Alive</h3>
                  <p>Cukup tuntaskan 1 hal.</p>
                </div>

                <div className="deck-card-center" aria-hidden="true">
                  <svg
                    className="streak-flame-svg"
                    viewBox="0 0 120 140"
                    fill="none"
                  >
                    <defs>
                      <linearGradient
                        id="flameOuter"
                        x1="60"
                        y1="10"
                        x2="60"
                        y2="130"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop offset="0%" stopColor="#FEF08A" />
                        <stop offset="48%" stopColor="#FDE047" />
                        <stop offset="100%" stopColor="#FFFFFF" />
                      </linearGradient>
                      <linearGradient
                        id="flameInner"
                        x1="60"
                        y1="52"
                        x2="60"
                        y2="124"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop offset="0%" stopColor="#FFFFFF" />
                        <stop offset="100%" stopColor="#FEF9C3" />
                      </linearGradient>
                    </defs>
                    {/* Soft glow halo */}
                    <circle
                      cx="60"
                      cy="84"
                      r="44"
                      fill="#FEF08A"
                      fillOpacity="0.22"
                    />
                    {/* Main Flame Silhouette */}
                    <path
                      d="M62 10C62 10 98 42 98 80C98 106 81 126 60 126C39 126 22 106 22 80C22 62 32 45 43 34C43 49 52 56 58 56C63 40 62 10 62 10Z"
                      fill="url(#flameOuter)"
                    />
                    {/* Inner Core Flame */}
                    <path
                      d="M60 58C60 58 78 74 78 94C78 108 70 118 60 118C50 118 42 108 42 94C42 84 48 75 54 70C54 77 58 80 60 80C62 72 60 58 60 58Z"
                      fill="url(#flameInner)"
                    />
                  </svg>
                </div>

                <span className="deck-card-foot">Streak Aktif</span>
              </div>

              {/* Back-Right Card: Night Sky Gradient — Tiket Istirahat 2 / 2 */}
              <div className="streak-deck-card card-night">
                <div className="night-stars" aria-hidden="true">
                  <span className="n-star s1" />
                  <span className="n-star s2" />
                  <span className="n-star s3" />
                  <span className="n-star s4" />
                  <span className="n-star s5" />
                </div>

                <div className="deck-card-head">
                  <h3>Tiket Istirahat</h3>
                </div>

                <div className="deck-card-center">
                  <div className="night-ticket-ratio">
                    2 <span className="ratio-slash">/</span> 2
                  </div>
                  <span className="night-ticket-sub">Tersedia minggu ini</span>
                </div>

                <span className="deck-card-foot">Anti-Stres</span>
              </div>
            </div>
          </div>

          <div className="feature-copy">
            <h2>Tetap konsisten tanpa stres</h2>
            <p>
              Cukup tuntaskan <strong>1 dari 4 kebiasaan</strong> tiap hari agar
              progresmu tetap aman.
            </p>
            <ul className="benefit-list">
              <li>
                <strong>1/4 sudah cukup</strong> di hari yang sibuk
              </li>
              <li>
                <strong>Bonus tiket istirahat</strong> gratis per minggu
              </li>
            </ul>
          </div>
        </div>

        {/* Row B: Copy Left, Visual Right */}
        <div className="feature-row reverse" id="bagikan">
          <div className="feature-copy">
            <h2>Bagikan pencapaian sehatmu ke Story</h2>
            <p>
              Ubah progres harianmu menjadi Story yang estetik
              dalam sekali tekan.
            </p>
            <ul className="benefit-list">
              <li>
                <strong>Langsung pas</strong> untuk Instagram Story, WhatsApp,
                &amp; TikTok
              </li>
              <li>
                <strong>Sembunyikan catatan pribadi</strong> sebelum dibagikan
              </li>
            </ul>
          </div>

          <div className="feature-visual">
            <div className="tactile-card share-studio-card">
              <div className="share-controls">
                <div className="share-mode-tabs">
                  <button
                    type="button"
                    className={`mini-tab${
                      shareMode === "weekly" ? " active" : ""
                    }`}
                    onClick={() => setShareMode("weekly")}
                  >
                    Story Mingguan
                  </button>
                  <button
                    type="button"
                    className={`mini-tab${
                      shareMode === "daily" ? " active" : ""
                    }`}
                    onClick={() => setShareMode("daily")}
                  >
                    Story Harian
                  </button>
                </div>
                <label className="privacy-check">
                  <input
                    type="checkbox"
                    id="privacyCheck"
                    checked={hideSecretNote}
                    onChange={(e) => handlePrivacyToggle(e.target.checked)}
                  />
                  <span>Sembunyikan catatan pribadi</span>
                </label>
              </div>

              {/* Unified Portrait Shareable Story (Mingguan & Harian) */}
              <div className="share-preview active">
                <div className="story-photo-mock">
                  <div className="story-bars" aria-hidden="true">
                    <span
                      className={`s-bar${shareMode === "weekly" ? " active" : ""}`}
                    />
                    <span
                      className={`s-bar${shareMode === "daily" ? " active" : ""}`}
                    />
                  </div>

                  <div className="story-header-block">
                    <span className="story-hint">{activeStory.heading}</span>
                    <div className="story-streak-hero">
                      <svg
                        className="story-streak-flame"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M12.5 2.5C12.5 2.5 18 7.5 18 13C18 16.8 15.4 20 12 20C8.6 20 6 16.8 6 13C6 10.2 7.6 7.6 9.4 6C9.4 8.2 10.8 9.4 11.8 9.4C12.6 7 12.5 2.5 12.5 2.5Z"
                          fill="#FF9600"
                        />
                        <path
                          d="M12 10.5C12 10.5 14.8 12.8 14.8 15.5C14.8 17.5 13.6 19 12 19C10.4 19 9.2 17.5 9.2 15.5C9.2 14.1 10.1 12.9 11 12.2C11 13.2 11.6 13.7 12 13.7C12.3 12.6 12 10.5 12 10.5Z"
                          fill="#FEF08A"
                        />
                      </svg>
                      <strong>{activeStory.streak}</strong>
                    </div>
                  </div>

                  <div className="story-pillar-list">
                    {activeStory.pillars.map((pillar) => (
                      <div key={pillar.key} className="story-pillar-row">
                        <span className="story-pillar-label">
                          <span
                            className={`story-pillar-dot dot-${pillar.key}`}
                            aria-hidden="true"
                          />
                          {pillar.label}
                        </span>
                        <span className="story-pillar-values">
                          {pillar.values.map((val) => (
                            <span key={val}>{val}</span>
                          ))}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="story-private-box">
                    <span className="story-private-label">Catatan Pribadi</span>
                    <p
                      className={`private-note-item${
                        hideSecretNote ? " hidden-note" : ""
                      }`}
                    >
                      &ldquo;{activeStory.privateNote}&rdquo;
                    </p>
                  </div>

                  <div className="story-brand-footer">
                    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
                      <rect
                        x="2"
                        y="2"
                        width="32"
                        height="32"
                        rx="10"
                        fill="#10B981"
                        stroke="#059669"
                        strokeWidth="2"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="8.5"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                      <ellipse
                        cx="18"
                        cy="18"
                        rx="4"
                        ry="8.5"
                        stroke="#FFFFFF"
                        strokeWidth="1.8"
                      />
                      <line
                        x1="9.5"
                        y1="18"
                        x2="26.5"
                        y2="18"
                        stroke="#FFFFFF"
                        strokeWidth="1.8"
                      />
                      <circle
                        cx="24"
                        cy="11"
                        r="2.8"
                        fill="#FF9600"
                        stroke="#FFFFFF"
                        strokeWidth="1.4"
                      />
                    </svg>
                    <span>BeHealth</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
