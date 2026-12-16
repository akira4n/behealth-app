"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Heart, Home, Image as ImageIcon, User } from "lucide-react";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { cn } from "@/lib/utils";

interface NavItem {
  key: string;
  label: string;
  mobileLabel: string;
  href?: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const NAV_ITEMS: readonly NavItem[] = [
  {
    key: "beranda",
    label: "Beranda",
    mobileLabel: "Beranda",
    href: "/dashboard",
    icon: Home,
  },
  {
    key: "fokus",
    label: "Ruang Fokus",
    mobileLabel: "Fokus",
    icon: Clock,
  },
  {
    key: "pemulihan",
    label: "Pemulihan",
    mobileLabel: "Pulih",
    icon: Heart,
  },
  {
    key: "feed",
    label: "Feed & Story",
    mobileLabel: "Feed",
    icon: ImageIcon,
  },
  {
    key: "profil",
    label: "Profil",
    mobileLabel: "Profil",
    icon: User,
  },
] as const;

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, persona, streakDays } = useDashboard();

  return (
    <div className="dash-root" data-persona={persona}>
      <div className="dash-backdrop" aria-hidden="true" />

      <div className="app-shell">
        {/* Desktop Left Navigation Rail */}
        <aside className="left-rail" aria-label="Navigasi Dashboard BeHealth">
          <div>
            <Link href="/" className="rail-brand">
              <svg
                className="rail-brand-icon"
                viewBox="0 0 36 36"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="2"
                  y="2"
                  width="32"
                  height="32"
                  rx="10"
                  fill="var(--emerald)"
                  stroke="var(--emerald-lip)"
                  strokeWidth="2"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="8.5"
                  stroke="var(--white)"
                  strokeWidth="2"
                />
                <ellipse
                  cx="18"
                  cy="18"
                  rx="4"
                  ry="8.5"
                  stroke="var(--white)"
                  strokeWidth="1.8"
                />
                <line
                  x1="9.5"
                  y1="18"
                  x2="26.5"
                  y2="18"
                  stroke="var(--white)"
                  strokeWidth="1.8"
                />
              </svg>
              <span className="rail-brand-word">BeHealth</span>
            </Link>

            <nav className="rail-nav">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = item.href ? pathname === item.href : false;

                if (item.href) {
                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      className={cn("rail-link", isActive && "active")}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <Icon strokeWidth={2.1} />
                      <span>{item.label}</span>
                    </Link>
                  );
                }

                return (
                  <span
                    key={item.key}
                    className="rail-link inert"
                    aria-disabled="true"
                  >
                    <Icon strokeWidth={2.1} />
                    <span>{item.label}</span>
                  </span>
                );
              })}
            </nav>
          </div>

          <div className="rail-footer">
            <Link href="/" className="rail-back-btn">
              &larr; Landing Page
            </Link>
            <div className="rail-user-pill">
              <div className="rail-avatar">{user.initial}</div>
              <div className="rail-user-meta">
                <strong>{user.name}</strong>
                <span>Streak {streakDays} Hari</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Dashboard Canvas */}
        <main className="dash-main">{children}</main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav className="mobile-bottom-nav" aria-label="Navigasi Mobile">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.href ? pathname === item.href : false;

          if (item.href) {
            return (
              <Link
                key={item.key}
                href={item.href}
                className={cn("mobile-tab", isActive && "active")}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon strokeWidth={2.1} />
                <span>{item.mobileLabel}</span>
              </Link>
            );
          }

          return (
            <span
              key={item.key}
              className="mobile-tab inert"
              aria-disabled="true"
            >
              <Icon strokeWidth={2.1} />
              <span>{item.mobileLabel}</span>
            </span>
          );
        })}
      </nav>
    </div>
  );
}
