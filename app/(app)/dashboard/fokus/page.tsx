import type { Metadata } from "next";
import { FocusWorkspace } from "@/components/dashboard/fokus/focus-workspace";

export const metadata: Metadata = {
  title: "Ruang Fokus",
};

export default function FokusPage() {
  return (
    <section id="fokus" className="module-section">
      <div className="module-head">
        <div className="module-title-wrap">
          <h2>Ruang Fokus</h2>
        </div>
      </div>

      <FocusWorkspace />
    </section>
  );
}
