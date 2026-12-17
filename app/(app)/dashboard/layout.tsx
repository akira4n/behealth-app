import { Suspense } from "react";
import { getTodayRhythm } from "@/lib/queries/dashboard";
import { DashboardProvider } from "@/components/dashboard/dashboard-provider";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardShellSkeleton } from "@/components/ui/dashboard-skeleton";

async function DashboardDataLoader({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialSnapshot = await getTodayRhythm();

  return (
    <DashboardProvider
      key={initialSnapshot.user.email}
      initialSnapshot={initialSnapshot}
    >
      <DashboardShell>{children}</DashboardShell>
    </DashboardProvider>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardShellSkeleton />}>
      <DashboardDataLoader>{children}</DashboardDataLoader>
    </Suspense>
  );
}
