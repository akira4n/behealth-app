"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Clock,
  Droplets,
  Heart,
  Home,
  Share2,
  Sparkles,
  User,
  Zap,
} from "lucide-react";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { cn } from "@/lib/utils";

const PEMULIHAN_SUBITEMS = [
  {
    key: "body",
    label: "Body",
    href: "/dashboard/pemulihan/body",
    icon: Zap,
    dotClass: "sub-dot-body",
  },
  {
    key: "fuel",
    label: "Fuel",
    href: "/dashboard/pemulihan/fuel",
    icon: Droplets,
    dotClass: "sub-dot-fuel",
  },
  {
    key: "soul",
    label: "Soul",
    href: "/dashboard/pemulihan/soul",
    icon: Sparkles,
    dotClass: "sub-dot-soul",
  },
] as const;

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, theme, streakDays } = useDashboard();

  const isOnPemulihan = pathname.startsWith("/dashboard/pemulihan");

  // Desktop sidebar dropdown state: auto-open on /dashboard/pemulihan/*, toggleable anywhere
  const [desktopOverride, setDesktopOverride] = useState<{
    path: string;
    open: boolean;
  } | null>(null);
  const isDesktopDropdownOpen =
    desktopOverride?.path === pathname ? desktopOverride.open : isOnPemulihan;

  // Mobile popover dropdown state: auto-closes on navigation
  const [mobileOverride, setMobileOverride] = useState<{
    path: string;
    open: boolean;
  } | null>(null);
  const isMobilePopoverOpen =
    mobileOverride?.path === pathname ? mobileOverride.open : false;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    return () => {
      delete document.documentElement.dataset.theme;
    };
  }, [theme]);

  useEffect(() => {
    if (!isMobilePopoverOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOverride({ path: pathname, open: false });
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobilePopoverOpen, pathname]);

  return (
    <div className="dash-root" data-theme={theme}>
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
              <Link
                href="/dashboard"
                className={cn(
                  "rail-link",
                  pathname === "/dashboard" && "active"
                )}
                aria-current={pathname === "/dashboard" ? "page" : undefined}
              >
                <Home strokeWidth={2.1} />
                <span>Beranda</span>
              </Link>

              <Link
                href="/dashboard/fokus"
                className={cn(
                  "rail-link",
                  pathname === "/dashboard/fokus" && "active"
                )}
                aria-current={
                  pathname === "/dashboard/fokus" ? "page" : undefined
                }
              >
                <Clock strokeWidth={2.1} />
                <span>Ruang Fokus</span>
              </Link>

              {/* Pemulihan Dropdown (Body, Fuel, Soul) */}
              <div className="rail-dropdown-group">
                <button
                  type="button"
                  className={cn(
                    "rail-link rail-dropdown-trigger",
                    isOnPemulihan && "active"
                  )}
                  aria-expanded={isDesktopDropdownOpen}
                  aria-controls="rail-pemulihan-submenu"
                  onClick={() =>
                    setDesktopOverride({
                      path: pathname,
                      open: !isDesktopDropdownOpen,
                    })
                  }
                >
                  <span className="flex items-center gap-3">
                    <Heart strokeWidth={2.1} />
                    <span>Pemulihan</span>
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-transform duration-200",
                      isDesktopDropdownOpen && "rotate-180"
                    )}
                  />
                </button>

                {isDesktopDropdownOpen ? (
                  <div
                    id="rail-pemulihan-submenu"
                    className="rail-submenu"
                    role="region"
                    aria-label="Submenu Pemulihan"
                  >
                    {PEMULIHAN_SUBITEMS.map((sub) => {
                      const SubIcon = sub.icon;
                      const subActive = pathname === sub.href;
                      return (
                        <Link
                          key={sub.key}
                          href={sub.href}
                          className={cn(
                            "rail-sublink",
                            subActive && "active"
                          )}
                          aria-current={subActive ? "page" : undefined}
                        >
                          <span
                            className={cn("rail-sub-icon", sub.dotClass)}
                            aria-hidden="true"
                          >
                            <SubIcon className="h-3.5 w-3.5" strokeWidth={2.2} />
                          </span>
                          <span>{sub.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>

              <Link
                href="/dashboard/recap"
                className={cn(
                  "rail-link",
                  pathname === "/dashboard/recap" && "active"
                )}
                aria-current={
                  pathname === "/dashboard/recap" ? "page" : undefined
                }
              >
                <Share2 strokeWidth={2.1} />
                <span>BeHealth Recap</span>
              </Link>

              <Link
                href="/dashboard/profil"
                className={cn(
                  "rail-link",
                  pathname === "/dashboard/profil" && "active"
                )}
                aria-current={
                  pathname === "/dashboard/profil" ? "page" : undefined
                }
              >
                <User strokeWidth={2.1} />
                <span>Profil</span>
              </Link>
            </nav>
          </div>

          <div className="rail-footer">
            <Link href="/" className="rail-back-btn">
              &larr; Landing Page
            </Link>
            <Link href="/dashboard/profil" className="rail-user-pill">
              <div className="rail-avatar">{user.initial}</div>
              <div className="rail-user-meta">
                <strong>{user.name}</strong>
                <span>Streak {streakDays} Hari</span>
              </div>
            </Link>
          </div>
        </aside>

        {/* Main Dashboard Canvas */}
        <main className="dash-main">{children}</main>
      </div>

      {/* Mobile Pemulihan Popover Dropdown */}
      {isMobilePopoverOpen ? (
        <>
          <div
            className="mobile-popover-backdrop"
            aria-hidden="true"
            onClick={() =>
              setMobileOverride({ path: pathname, open: false })
            }
          />
          <div
            id="mobile-pemulihan-menu"
            className="mobile-pemulihan-popover"
            role="menu"
            aria-label="Pilih Pilar Pemulihan"
          >
            <span className="mobile-popover-title">Pilih Pemulihan</span>
            <div className="grid grid-cols-3 gap-2">
              {PEMULIHAN_SUBITEMS.map((sub) => {
                const SubIcon = sub.icon;
                const subActive = pathname === sub.href;
                return (
                  <Link
                    key={sub.key}
                    href={sub.href}
                    role="menuitem"
                    className={cn(
                      "mobile-popover-item",
                      subActive && "active"
                    )}
                    onClick={() =>
                      setMobileOverride({ path: pathname, open: false })
                    }
                  >
                    <span className={cn("rail-sub-icon", sub.dotClass)}>
                      <SubIcon className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                    <span>{sub.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </>
      ) : null}

      {/* Mobile Bottom Tab Bar */}
      <nav className="mobile-bottom-nav" aria-label="Navigasi Mobile">
        <Link
          href="/dashboard"
          className={cn("mobile-tab", pathname === "/dashboard" && "active")}
          aria-current={pathname === "/dashboard" ? "page" : undefined}
        >
          <Home strokeWidth={2.1} />
          <span>Beranda</span>
        </Link>

        <Link
          href="/dashboard/fokus"
          className={cn(
            "mobile-tab",
            pathname === "/dashboard/fokus" && "active"
          )}
          aria-current={pathname === "/dashboard/fokus" ? "page" : undefined}
        >
          <Clock strokeWidth={2.1} />
          <span>Fokus</span>
        </Link>

        <button
          type="button"
          className={cn(
            "mobile-tab mobile-tab-btn",
            (isOnPemulihan || isMobilePopoverOpen) && "active"
          )}
          aria-expanded={isMobilePopoverOpen}
          aria-controls="mobile-pemulihan-menu"
          onClick={() =>
            setMobileOverride({
              path: pathname,
              open: !isMobilePopoverOpen,
            })
          }
        >
          <Heart strokeWidth={2.1} />
          <span>Pulih</span>
        </button>

        <Link
          href="/dashboard/recap"
          className={cn(
            "mobile-tab",
            pathname === "/dashboard/recap" && "active"
          )}
          aria-current={pathname === "/dashboard/recap" ? "page" : undefined}
        >
          <Share2 strokeWidth={2.1} />
          <span>Recap</span>
        </Link>

        <Link
          href="/dashboard/profil"
          className={cn(
            "mobile-tab",
            pathname === "/dashboard/profil" && "active"
          )}
          aria-current={pathname === "/dashboard/profil" ? "page" : undefined}
        >
          <User strokeWidth={2.1} />
          <span>Profil</span>
        </Link>
      </nav>
    </div>
  );
}
