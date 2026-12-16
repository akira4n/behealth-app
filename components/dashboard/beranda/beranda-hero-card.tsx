"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { MascotAvatar } from "@/components/dashboard/mascot-avatar";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { cn } from "@/lib/utils";

export function BerandaHeroCard() {
  const {
    user,
    persona,
    setPersona,
    streakDays,
    holidayQuotaLeft,
    holidayQuotaMax,
    stats,
  } = useDashboard();

  const ringOffset = Math.max(0, Math.min(100, 100 - stats.energyPercent));

  return (
    <GlassCard className="beranda-hero-card">
      <div className="beranda-left-col">
        <div className="greeting-copy">
          <div
            className="persona-switcher"
            role="group"
            aria-label="Pilih karakter maskot"
          >
            <button
              type="button"
              className={cn("persona-btn", persona === "cowok" && "active")}
              aria-pressed={persona === "cowok"}
              onClick={() => setPersona("cowok")}
            >
              Cowok
            </button>
            <button
              type="button"
              className={cn("persona-btn", persona === "cewek" && "active")}
              aria-pressed={persona === "cewek"}
              onClick={() => setPersona("cewek")}
            >
              Cewek
            </button>
          </div>
          <h1>Halo, {user.name}!</h1>
          <p>{user.motto}</p>
        </div>

        <div className="beranda-metrics">
          <div className="metric-chip">
            <svg className="mini-ring" viewBox="0 0 40 40" aria-hidden="true">
              <circle className="mini-ring-bg" cx="20" cy="20" r="16" />
              <circle
                className="mini-ring-fill"
                cx="20"
                cy="20"
                r="16"
                pathLength={100}
                style={{ strokeDashoffset: ringOffset }}
              />
            </svg>
            <div>
              <strong>{stats.energyPercent}%</strong>
              <small>Energi</small>
            </div>
          </div>

          <div className="metric-chip">
            <div>
              <strong>{streakDays} Hari</strong>
              <small>{stats.isStreakSafe ? "Streak Aman" : "Kejar 50%"}</small>
            </div>
          </div>

          <div className="metric-chip">
            <div>
              <strong>
                {holidayQuotaLeft} / {holidayQuotaMax}
              </strong>
              <small>Kuota Libur</small>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Personalized Character + Floating Progress Bars */}
      <div className="beranda-mascot-stage">
        <MascotAvatar persona={persona} />

        <div className="float-prog fp-energy">
          <div className="fp-head">
            <span>Energi Harian</span>
            <strong>{stats.energyPercent}%</strong>
          </div>
          <div className="fp-track">
            <div
              className="fp-fill fp-fill-blue"
              style={{ width: `${stats.energyPercent}%` }}
            />
          </div>
        </div>

        <div className="float-prog fp-badge">
          <span className="fp-dot-amber" aria-hidden="true" />
          <strong>{streakDays} Hari Seimbang</strong>
        </div>

        <div className="float-prog fp-streak">
          <div className="fp-head">
            <span>Streak Aman</span>
            <strong>
              {stats.completedCount} / {stats.totalCount}
            </strong>
          </div>
          <div className="fp-track">
            <div
              className="fp-fill fp-fill-amber"
              style={{ width: `${stats.energyPercent}%` }}
            />
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
