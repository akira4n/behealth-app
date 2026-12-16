import type { Metadata } from "next";
import { BerandaWorkspace } from "@/components/dashboard/beranda/beranda-workspace";

export const metadata: Metadata = {
  title: "Beranda",
};

export default function DashboardPage() {
  return (
    <section id="beranda" className="module-section">
      <div className="module-head">
        <div className="module-title-wrap">
          <span className="module-step-tag">01 Beranda</span>
          <h2>Ritme Hari Ini</h2>
        </div>
      </div>

      <BerandaWorkspace />
    </section>
  );
}
