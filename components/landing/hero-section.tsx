"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { MascotAvatar } from "@/components/dashboard/mascot-avatar";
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

          {/* Central Mascot Character (Shared with Dashboard MascotAvatar) */}
          <div className="hero-mascot-wrap" aria-hidden="true">
            <MascotAvatar gender="male" className="hero-mascot-svg" />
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
