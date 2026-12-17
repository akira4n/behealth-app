"use client";

import Link from "next/link";
import type { OrbStatus, PillarCategory } from "@/lib/types/dashboard";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { cn, PILLAR_LABELS, PILLAR_LIST } from "@/lib/utils";

const PILLAR_HREF: Record<PillarCategory, string> = {
  digital: "/dashboard/fokus",
  body: "/dashboard/pemulihan/body",
  fuel: "/dashboard/pemulihan/fuel",
  soul: "/dashboard/pemulihan/soul",
};

function PillarIcon({ category }: { category: PillarCategory }) {
  switch (category) {
    case "digital":
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M2.5 12C4.8 7.8 8.2 6 12 6C15.8 6 19.2 7.8 21.5 12C19.2 16.2 15.8 18 12 18C8.2 18 4.8 16.2 2.5 12Z"
            stroke="var(--white)"
            strokeWidth="2.2"
          />
          <circle cx="12" cy="12" r="3" fill="var(--white)" />
        </svg>
      );
    case "body":
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M13.5 3L6 13.5H11.5L10 21L18 10.5H12.5L13.5 3Z"
            fill="var(--white)"
          />
        </svg>
      );
    case "fuel":
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3.5C12 3.5 6 10.5 6 14.5C6 18 8.7 20.5 12 20.5C15.3 20.5 18 18 18 14.5C18 10.5 12 3.5 12 3.5Z"
            fill="var(--white)"
          />
        </svg>
      );
    case "soul":
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3C13.2 8.8 15.2 10.8 21 12C15.2 13.2 13.2 15.2 12 21C10.8 15.2 8.8 13.2 3 12C8.8 10.8 10.8 8.8 12 3Z"
            fill="var(--white)"
          />
        </svg>
      );
  }
}

function getStatusPillText(status: OrbStatus): string {
  switch (status) {
    case "done":
      return "Selesai";
    case "active":
      return "Aktif • Kelola";
    case "dim":
      return "Kosong • Mulai";
  }
}

const ACTIVE_WAVE_COLORS: Partial<
  Record<PillarCategory, { back: string; front: string }>
> = {
  fuel: { back: "var(--emerald-glow)", front: "var(--emerald)" },
  body: { back: "var(--amber-glow)", front: "var(--amber)" },
};

export function ReactiveOrbs() {
  const { orbStatuses } = useDashboard();

  return (
    <div
      className="orbs-reference-grid"
      role="navigation"
      aria-label="4 Orb Kategori Reaktif"
    >
      {PILLAR_LIST.map((pillar) => {
        const status = orbStatuses[pillar];
        const label = PILLAR_LABELS[pillar];
        const waveColors = status === "active" ? ACTIVE_WAVE_COLORS[pillar] : undefined;

        return (
          <Link
            key={pillar}
            href={PILLAR_HREF[pillar]}
            className={cn(
              "orb-state-card",
              `orb-p-${pillar}`,
              `orb-state-${status}`
            )}
            aria-label={`Buka pilar ${label}`}
          >
            <div className="orb-visual">
              {waveColors ? (
                <span className="orb-liquid-clip" aria-hidden="true">
                  <svg
                    className="orb-wave-svg orb-wave-back"
                    viewBox="0 0 200 40"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M0 10 Q25 2 50 10 T100 10 T150 10 T200 10 L200 40 L0 40 Z"
                      fill={waveColors.back}
                      fillOpacity="0.82"
                    />
                  </svg>
                  <svg
                    className="orb-wave-svg orb-wave-front"
                    viewBox="0 0 200 40"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M0 11 Q25 19 50 11 T100 11 T150 11 T200 11 L200 40 L0 40 Z"
                      fill={waveColors.front}
                    />
                  </svg>
                </span>
              ) : null}
              <PillarIcon category={pillar} />
              {status === "done" ? (
                <span className="orb-badge-tick" aria-hidden="true">
                  &#10003;
                </span>
              ) : null}
              {status === "dim" ? (
                <span className="orb-badge-plus" aria-hidden="true">
                  +
                </span>
              ) : null}
            </div>
            <strong>{label}</strong>
            <span className="orb-status-pill">{getStatusPillText(status)}</span>
          </Link>
        );
      })}
    </div>
  );
}
