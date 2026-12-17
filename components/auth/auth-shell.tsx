import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BeHealthLogo } from "@/components/ui/behealth-logo";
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
              <BeHealthLogo width={34} height={34} />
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
