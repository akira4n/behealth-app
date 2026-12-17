"use client";

import { useMemo, useState } from "react";
import { CalendarClock, Info, ShieldCheck, Ticket } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Modal } from "@/components/ui/modal";
import { TactileButton } from "@/components/ui/tactile-button";
import { MascotAvatar } from "@/components/dashboard/mascot-avatar";
import { StreakFlameIcon } from "@/components/dashboard/beranda/streak-flame-icon";
import { BeHealthBuddyBubble } from "@/components/dashboard/beranda/behealth-buddy-bubble";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { cn } from "@/lib/utils";

const MONTH_SHORT_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
] as const;

function getNextSundayLabel(todayIso?: string): string {
  if (!todayIso) return "Minggu ini";
  const [yearStr, monthStr, dayStr] = todayIso.split("-");
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  const day = Number(dayStr);
  if (!year || Number.isNaN(monthIndex) || !day) return "Minggu ini";

  const current = new Date(Date.UTC(year, monthIndex, day));
  const dayOfWeek = current.getUTCDay(); // 0 = Minggu
  const daysUntilSunday = dayOfWeek === 0 ? 7 : 7 - dayOfWeek;
  const nextSunday = new Date(
    Date.UTC(year, monthIndex, day + daysUntilSunday)
  );

  return `Minggu, ${nextSunday.getUTCDate()} ${MONTH_SHORT_ID[nextSunday.getUTCMonth()]} ${nextSunday.getUTCFullYear()}`;
}

export function BerandaHeroCard() {
  const {
    user,
    gender,
    streakDays,
    holidayQuotaLeft,
    holidayQuotaMax,
    stats,
    calendarDays,
  } = useDashboard();

  const [holidayModalOpen, setHolidayModalOpen] = useState(false);

  const ringOffset = Math.max(0, Math.min(100, 100 - stats.completionPercent));

  const nextSundayLabel = useMemo(() => {
    const todayRecord = calendarDays[calendarDays.length - 1];
    return getNextSundayLabel(todayRecord?.dateIso);
  }, [calendarDays]);

  const ticketSlots = useMemo(
    () => Array.from({ length: holidayQuotaMax }, (_, idx) => idx < holidayQuotaLeft),
    [holidayQuotaLeft, holidayQuotaMax]
  );

  return (
    <>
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

            <button
              type="button"
              className="metric-chip metric-chip-interactive"
              onClick={() => setHolidayModalOpen(true)}
              aria-label="Lihat informasi Kuota Libur dan jadwal reset"
            >
              <span className="holiday-chip-icon" aria-hidden="true">
                <Ticket className="h-5 w-5" />
              </span>
              <div>
                <strong>
                  {holidayQuotaLeft} / {holidayQuotaMax}
                </strong>
                <small>
                  Kuota Libur{" "}
                  <Info
                    className="inline-block h-3 w-3 align-[-1px] opacity-70"
                    aria-hidden="true"
                  />
                </small>
              </div>
            </button>
          </div>

          <BeHealthBuddyBubble />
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

      <Modal
        open={holidayModalOpen}
        onClose={() => setHolidayModalOpen(false)}
        title="Kuota Libur Anti-Stres"
        description="Pelindung streak otomatis untuk hari sibuk atau waktu istirahatmu."
      >
        <div className="space-y-4">
          <div className="holiday-ticket-grid">
            {ticketSlots.map((isAvailable, idx) => (
              <div
                key={idx}
                className={cn(
                  "holiday-ticket-slot",
                  isAvailable ? "is-available" : "is-used"
                )}
              >
                <Ticket className="h-5 w-5 shrink-0" aria-hidden="true" />
                <div>
                  <strong>Tiket #{idx + 1}</strong>
                  <small>{isAvailable ? "Tersedia" : "Sudah terpakai"}</small>
                </div>
              </div>
            ))}
          </div>

          <div className="holiday-reset-box">
            <CalendarClock className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <span className="holiday-reset-title">
                Di-reset otomatis setiap hari Minggu
              </span>
              <p>
                Kuota libur akan kembali penuh menjadi{" "}
                <strong>
                  {holidayQuotaMax}/{holidayQuotaMax}
                </strong>{" "}
                setiap hari Minggu (reset berikutnya:{" "}
                <strong>{nextSundayLabel}</strong>).
              </p>
            </div>
          </div>

          <div className="holiday-info-note">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>
              Kalau ada hari di mana kamu tidak sempat menyelesaikan 1 pilar
              pun, 1 kuota libur otomatis aktif agar streak harianmu tetap aman
              dan tidak hangus.
            </p>
          </div>

          <TactileButton
            type="button"
            onClick={() => setHolidayModalOpen(false)}
            className="w-full py-2.5 text-sm"
          >
            Mengerti
          </TactileButton>
        </div>
      </Modal>
    </>
  );
}
