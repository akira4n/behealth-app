"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { HeroGlobe } from "./hero-globe";
import { useLanding, type PillarTab } from "./landing-context";

interface HeroOrbItem {
  key: PillarTab;
  className: string;
  label: string;
  description: string;
  ariaLabel: string;
  icon: ReactNode;
}

const HERO_ORBS: HeroOrbItem[] = [
  {
    key: "mata",
    className: "orb-digital",
    label: "Digital",
    description: "Jeda mata berkala & fokus tanpa lelah",
    ariaLabel: "Buka pilar Digital",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M2.5 12C4.8 7.8 8.2 6 12 6C15.8 6 19.2 7.8 21.5 12C19.2 16.2 15.8 18 12 18C8.2 18 4.8 16.2 2.5 12Z"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="3" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    key: "nutrisi",
    className: "orb-fuel",
    label: "Fuel",
    description: "Tetap terhidrasi dan cukup protein",
    ariaLabel: "Buka pilar Fuel",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3.5C12 3.5 6 10.5 6 14.5C6 18 8.7 20.5 12 20.5C15.3 20.5 18 18 18 14.5C18 10.5 12 3.5 12 3.5Z"
          fill="#FFFFFF"
        />
      </svg>
    ),
  },
  {
    key: "tubuh",
    className: "orb-body",
    label: "Body",
    description: "Gerak ringan & peregangan anti pegal",
    ariaLabel: "Buka pilar Body",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M13.5 3L6 13.5H11.5L10 21L18 10.5H12.5L13.5 3Z"
          fill="#FFFFFF"
        />
      </svg>
    ),
  },
  {
    key: "pikiran",
    className: "orb-soul",
    label: "Soul",
    description: "Tenangkan pikiran sebelum tidur",
    ariaLabel: "Buka pilar Soul",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3C13.2 8.8 15.2 10.8 21 12C15.2 13.2 13.2 15.2 12 21C10.8 15.2 8.8 13.2 3 12C8.8 10.8 10.8 8.8 12 3Z"
          fill="#FFFFFF"
        />
      </svg>
    ),
  },
];

export function HeroSection() {
  const { jumpToTab } = useLanding();
  const [hoveredOrb, setHoveredOrb] = useState<PillarTab | null>(null);

  return (
    <section id="beranda" className="hero-section">
      {/* Soft Pastel Ambient Glows */}
      <div className="hero-ambient-glow" aria-hidden="true" />

      <div className="wrap hero-stage hero-banner-grid">
        {/* Left (~40%): Clean Punchy Hero Copy & CTAs */}
        <div className="hero-copy-col">
          <h1 className="hero-title">
            <span className="hero-title-accent">
              Seimbang
              <svg
                className="title-underline"
                viewBox="0 0 220 14"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 10C58 3 148 2 216 9"
                  stroke="#10B981"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>{" "}
            di depan layar.
          </h1>
          <p className="hero-subtitle">
            Fokus, gerak, hidrasi, dan tenang dalam satu ritme harian.{" "}
            <strong className="hero-motto-inline">
              Lakukan, biasakan, pamerkan!
            </strong>
          </p>

          <div className="hero-cta-group">
            <Link href="/register" className="btn btn-primary">
              Mulai Gratis
            </Link>
            <a href="#fitur" className="btn btn-hero-ghost">
              Lihat Fitur
            </a>
          </div>
        </div>

        {/* Right (~60%): BeHealth Identity Stage — Human Mascot + 360° Revolving Glass Orbs */}
        <div
          className="hero-identity-stage"
          role="group"
          aria-label="4 Pilar BeHealth berotasi mengelilingi pengguna"
        >
          {/* Luminous Orbital Rings */}
          <svg
            className="identity-orbits-svg"
            viewBox="0 0 640 460"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="320"
              cy="230"
              r="205"
              stroke="#10B981"
              strokeOpacity="0.20"
              strokeWidth="1.5"
              strokeDasharray="6 10"
            />
            <ellipse
              cx="320"
              cy="230"
              rx="265"
              ry="142"
              transform="rotate(-14 320 230)"
              stroke="#10B981"
              strokeOpacity="0.22"
              strokeWidth="1.5"
              strokeDasharray="7 10"
            />
            <ellipse
              cx="320"
              cy="230"
              rx="255"
              ry="136"
              transform="rotate(16 320 230)"
              stroke="#0EA5E9"
              strokeOpacity="0.20"
              strokeWidth="1.5"
              strokeDasharray="5 10"
            />
            <circle
              cx="320"
              cy="230"
              r="150"
              stroke="#8B5CF6"
              strokeOpacity="0.18"
              strokeWidth="1.2"
              strokeDasharray="3 10"
            />
          </svg>

          {/* 3D Rotating Earth Directly Beneath the Levitating Human */}
          <div className="hero-globe-wrap">
            <HeroGlobe />
          </div>

          {/* Central Duolingo-Inspired Flat Geometric Character Above Earth */}
          <div className="hero-mascot-wrap" aria-hidden="true">
            <svg className="hero-mascot-svg" viewBox="0 0 280 300" fill="none">
              {/* Soft Flat Ground Aura */}
              <ellipse
                cx="140"
                cy="272"
                rx="66"
                ry="10"
                fill="#10B981"
                fillOpacity="0.18"
              />

              {/* Back Hood Rim (Flat Deep Emerald) */}
              <rect
                x="84"
                y="118"
                width="112"
                height="44"
                rx="22"
                fill="#059669"
              />

              {/* Left Arm (Chunky Pill Limb Resting Gently) */}
              <g className="mascot-arm-left">
                <path
                  d="M94 154C70 166 64 190 76 206C82 214 94 214 100 208"
                  stroke="#10B981"
                  strokeWidth="22"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Cuff */}
                <path
                  d="M84 210L96 208"
                  stroke="#059669"
                  strokeWidth="22"
                  strokeLinecap="round"
                />
                {/* Rounded Hand */}
                <circle cx="101" cy="208" r="10.5" fill="#FFCBA4" />
              </g>

              {/* Right Arm (Chunky Pill Limb with Smooth Friendly Wave) */}
              <g className="mascot-arm-right">
                <path
                  d="M186 154Q220 162 224 118"
                  stroke="#10B981"
                  strokeWidth="22"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Cuff */}
                <path
                  d="M222 132L224 120"
                  stroke="#059669"
                  strokeWidth="22"
                  strokeLinecap="round"
                />
                {/* Rounded Hand + Thumb */}
                <circle cx="225" cy="112" r="11" fill="#FFCBA4" />
                <circle cx="215" cy="113" r="5" fill="#FFCBA4" />
              </g>

              {/* Seated Cross-Legged Chunky Pants (Flat Color-Blocking) */}
              <path
                d="M84 218C84 198 106 192 140 192C174 192 196 198 196 218C196 240 174 248 140 248C106 248 84 240 84 218Z"
                fill="#1E293B"
              />
              {/* Crossed Shin Overlap */}
              <rect
                x="96"
                y="222"
                width="88"
                height="22"
                rx="11"
                fill="#334155"
              />
              {/* Left Amber Sneaker + White Sole */}
              <g transform="rotate(-14 96 244)">
                <rect
                  x="72"
                  y="234"
                  width="36"
                  height="18"
                  rx="9"
                  fill="#FF9600"
                />
                <rect
                  x="72"
                  y="246"
                  width="36"
                  height="6"
                  rx="3"
                  fill="#FFFFFF"
                />
              </g>
              {/* Right Amber Sneaker + White Sole */}
              <g transform="rotate(14 184 244)">
                <rect
                  x="172"
                  y="234"
                  width="36"
                  height="18"
                  rx="9"
                  fill="#FF9600"
                />
                <rect
                  x="172"
                  y="246"
                  width="36"
                  height="6"
                  rx="3"
                  fill="#FFFFFF"
                />
              </g>

              {/* Chunky Emerald Hoodie Torso (Pure Flat Solid Colors) */}
              <rect
                x="88"
                y="128"
                width="104"
                height="94"
                rx="32"
                fill="#10B981"
              />
              {/* Flat Right-Side Color Block Shadow */}
              <path
                d="M168 131C182 135 192 147 192 160V190C192 208 178 222 160 222H154C168 214 174 200 174 184V156C174 146 172 137 168 131Z"
                fill="#059669"
                fillOpacity="0.35"
              />
              {/* Hoodie Hem Ribbing */}
              <rect
                x="92"
                y="206"
                width="96"
                height="16"
                rx="8"
                fill="#059669"
              />
              {/* Kangaroo Pocket */}
              <path
                d="M112 184H168L174 206H106L112 184Z"
                fill="#059669"
                fillOpacity="0.55"
              />
              {/* Hoodie Collar Arc */}
              <path
                d="M114 134C122 148 158 148 166 134"
                stroke="#059669"
                strokeWidth="7"
                strokeLinecap="round"
              />
              {/* Crisp White Drawstrings */}
              <line
                x1="128"
                y1="145"
                x2="128"
                y2="170"
                stroke="#FFFFFF"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <line
                x1="152"
                y1="145"
                x2="152"
                y2="165"
                stroke="#FFFFFF"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              {/* Minimal BeHealth White Leaf Emblem */}
              <path
                d="M166 154C172 158 173 165 166 171C159 165 160 158 166 154Z"
                fill="#FFFFFF"
              />

              {/* Chunky Duolingo-Style Head Group */}
              <g className="mascot-head-group">
                {/* Flat Rounded Ears */}
                <circle cx="90" cy="92" r="11" fill="#F4B589" />
                <circle cx="190" cy="92" r="11" fill="#F4B589" />

                {/* Chunky Squircle Head */}
                <rect
                  x="92"
                  y="40"
                  width="96"
                  height="94"
                  rx="36"
                  fill="#FFCBA4"
                />

                {/* Flat Chunky Hair + Swept Quiff */}
                <path
                  d="M90 76C90 46 112 28 144 28C172 28 190 46 190 76C184 62 170 54 150 56C132 58 110 62 90 76Z"
                  fill="#232B38"
                />
                {/* Playful Top Tuft (Duolingo Signature Silhouette) */}
                <path
                  d="M120 34C124 18 146 14 156 26C162 22 174 28 172 40C156 34 136 32 120 34Z"
                  fill="#232B38"
                />
                <path
                  d="M128 34C136 26 150 26 160 32"
                  stroke="#374151"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                {/* Chunky Capsule Eyebrows */}
                <path
                  d="M114 68C119 64 127 64 132 67"
                  stroke="#232B38"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
                <path
                  d="M148 67C153 64 161 64 166 68"
                  stroke="#232B38"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />

                {/* Big Expressive Close-Set Duolingo Eyes (with Blink) */}
                <g className="mascot-eyes">
                  <ellipse cx="125" cy="87" rx="10.5" ry="13.5" fill="#FFFFFF" />
                  <ellipse cx="155" cy="87" rx="10.5" ry="13.5" fill="#FFFFFF" />
                  <ellipse cx="126.5" cy="87" rx="5.2" ry="6.8" fill="#1E293B" />
                  <ellipse cx="156.5" cy="87" rx="5.2" ry="6.8" fill="#1E293B" />
                  <circle cx="129" cy="83" r="2.2" fill="#FFFFFF" />
                  <circle cx="159" cy="83" r="2.2" fill="#FFFFFF" />
                </g>

                {/* Crisp Round Glasses Framing the Big Eyes */}
                <circle
                  cx="124"
                  cy="87"
                  r="16.5"
                  stroke="#1E293B"
                  strokeWidth="3.6"
                />
                <circle
                  cx="156"
                  cy="87"
                  r="16.5"
                  stroke="#1E293B"
                  strokeWidth="3.6"
                />
                <line
                  x1="140.5"
                  y1="86"
                  x2="139.5"
                  y2="86"
                  stroke="#1E293B"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
                <path
                  d="M138.5 86H141.5"
                  stroke="#1E293B"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
                {/* Subtle Flat Lens Glints */}
                <line
                  x1="114"
                  y1="79"
                  x2="119"
                  y2="74"
                  stroke="#FFFFFF"
                  strokeOpacity="0.65"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <line
                  x1="146"
                  y1="79"
                  x2="151"
                  y2="74"
                  stroke="#FFFFFF"
                  strokeOpacity="0.65"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Flat Rosy Cheek Pills */}
                <ellipse
                  cx="106"
                  cy="104"
                  rx="7.5"
                  ry="4"
                  fill="#FB7185"
                  fillOpacity="0.4"
                />
                <ellipse
                  cx="174"
                  cy="104"
                  rx="7.5"
                  ry="4"
                  fill="#FB7185"
                  fillOpacity="0.4"
                />

                {/* Expressive Joyful Duolingo D-Smile */}
                <path
                  d="M126 109H154C154 121 148 126 140 126C132 126 126 121 126 109Z"
                  fill="#7F1D1D"
                />
                <path
                  d="M129 109H151V113C151 114.5 149.8 115 148.5 115H131.5C130.2 115 129 114.5 129 113V109Z"
                  fill="#FFFFFF"
                />
                <path
                  d="M133 122C136 119 144 119 147 122C145 125 142.5 126 140 126C137.5 126 135 125 133 122Z"
                  fill="#FB7185"
                />
              </g>
            </svg>
          </div>

          {/* 4 Interactive Revolving Glassmorphic Orbs (Digital, Fuel, Body, Soul) */}
          <div className={`orb-orbit-track${hoveredOrb ? " is-paused" : ""}`}>
            {HERO_ORBS.map((orb) => {
              const isHovered = hoveredOrb === orb.key;
              const isDimmed = hoveredOrb !== null && !isHovered;
              return (
                <button
                  key={orb.key}
                  type="button"
                  className={`orbit-orb ${orb.className}${
                    isHovered ? " is-hovered" : ""
                  }${isDimmed ? " is-dimmed" : ""}`}
                  onClick={() => jumpToTab(orb.key)}
                  onMouseEnter={() => setHoveredOrb(orb.key)}
                  onMouseLeave={() =>
                    setHoveredOrb((prev) => (prev === orb.key ? null : prev))
                  }
                  onFocus={() => setHoveredOrb(orb.key)}
                  onBlur={() =>
                    setHoveredOrb((prev) => (prev === orb.key ? null : prev))
                  }
                  aria-label={orb.ariaLabel}
                >
                  <span className="orbit-orb-inner">
                    <span className="orb-morph-shell">
                      <span className="orb-sphere">{orb.icon}</span>
                      <span className="orb-card-body" aria-hidden={!isHovered}>
                        <strong className="orb-card-title">{orb.label}</strong>
                        <span className="orb-card-desc">{orb.description}</span>
                      </span>
                    </span>
                    <span className="orb-label">{orb.label}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* 2 Subtle Floating Product Micro-Widgets */}
          <div className="hero-float-chip chip-streak" aria-hidden="true">
            <span className="chip-badge-icon chip-amber">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 3C12 3 17 8 17 13C17 16.5 14.8 19.5 12 19.5C9.2 19.5 7 16.5 7 13C7 10.5 8.5 8 10 6.5C10 8.5 11.2 9.5 12 9.5C12.5 7.5 12 3 12 3Z"
                  fill="#FF9600"
                />
              </svg>
            </span>
            <span className="chip-text">
              <strong>Nyalakan Api Mu</strong>
              <small>Jaga Streak Setiap Hari</small>
            </span>
          </div>

          <a
            href="#bagikan"
            className="hero-float-chip chip-eye"
            aria-label="Lihat fitur Bagikan ke Story"
          >
            <span className="chip-badge-icon chip-blue">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 12V19C4 19.6 4.4 20 5 20H19C19.6 20 20 19.6 20 19V12"
                  stroke="#1CB0F6"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 15V4M12 4L7.5 8.5M12 4L16.5 8.5"
                  stroke="#1CB0F6"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="chip-text">
              <strong>Pamerin Hidup Sehat Lo</strong>
              <small>Lakukan, Biasakan, Pamerkan!</small>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
