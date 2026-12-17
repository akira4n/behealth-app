"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { MascotAvatar } from "@/components/dashboard/mascot-avatar";
import { StreakFlameIcon } from "@/components/dashboard/beranda/streak-flame-icon";
import { useDashboard } from "@/components/dashboard/dashboard-provider";

export function BerandaHeroCard() {
  const {
    user,
    gender,
    streakDays,
    holidayQuotaLeft,
    holidayQuotaMax,
    stats,
  } = useDashboard();

  const ringOffset = Math.max(0, Math.min(100, 100 - stats.completionPercent));

  return (
    <GlassCard className="beranda-hero-card">
      <div className="beranda-left-col">
        <div className="greeting-copy">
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
              <strong>{stats.completionPercent}%</strong>
              <small>Task Terpenuhi</small>
            </div>
          </div>

          <div className="metric-chip">
            <StreakFlameIcon active={stats.isStreakSafe} size="md" />
            <div>
              <strong>{streakDays} Hari</strong>
              <small>
                {stats.isStreakSafe ? "Streak Aman" : "Selesaikan 1 Pilar"}
              </small>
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
        <MascotAvatar gender={gender} />

        <div className="float-prog fp-energy">
          <div className="fp-head">
            <span>Task Terpenuhi</span>
            <strong>{stats.completionPercent}%</strong>
          </div>
          <div className="fp-track">
            <div
              className="fp-fill fp-fill-blue"
              style={{ width: `${stats.completionPercent}%` }}
            />
          </div>
        </div>

        <div className="float-prog fp-badge">
          <StreakFlameIcon active={stats.isStreakSafe} size="sm" />
          <strong>{streakDays} Hari Seimbang</strong>
        </div>

        <div className="float-prog fp-streak">
          <div className="fp-head">
            <span>Streak Aman</span>
            <strong>
              {stats.completedPillarsCount}/{stats.activePillarsCount} Pilar
            </strong>
          </div>
          <div className="fp-track">
            <div
              className="fp-fill fp-fill-amber"
              style={{ width: `${stats.pillarProgressPercent}%` }}
            />
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
