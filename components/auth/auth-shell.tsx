import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import type { DashboardTheme } from "@/lib/types/dashboard";
import { cn } from "@/lib/utils";

interface AuthShellProps {
  theme?: DashboardTheme;
  maxWidthClass?: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthShell({
  theme = "mint",
  maxWidthClass = "max-w-[440px]",
  title,
  subtitle,
  children,
}: AuthShellProps) {
  return (
    <div className="auth-root" data-theme={theme}>
      <div className="auth-backdrop-mint" aria-hidden="true" />
      <div className="auth-backdrop-lavender" aria-hidden="true" />

      <main className={cn("auth-shell", maxWidthClass)}>
        <Link href="/" className="auth-back-link">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>

        <GlassCard className="auth-card">
          <div className="auth-brand-header">
            <Link
              href="/"
              className="auth-brand-mark"
              aria-label="BeHealth Beranda"
            >
              <svg
                width="34"
                height="34"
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
                <circle
                  cx="24"
                  cy="11"
                  r="2.8"
                  fill="var(--amber)"
                  stroke="var(--white)"
                  strokeWidth="1.4"
                />
              </svg>
              <span className="auth-brand-word">BeHealth</span>
            </Link>

            <h1 className="auth-title">{title}</h1>
            <p className="auth-subtitle">{subtitle}</p>
          </div>

          {children}
        </GlassCard>
      </main>
    </div>
  );
}
