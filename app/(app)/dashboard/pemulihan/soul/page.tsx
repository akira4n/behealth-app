import type { Metadata } from "next";
import { SoulView } from "@/components/dashboard/pemulihan/soul-view";

export const metadata: Metadata = {
  title: "Pemulihan — Soul",
};

export default function PemulihanSoulPage() {
  return (
    <section id="pemulihan-soul" className="module-section">
      <div className="module-head">
        <div className="module-title-wrap">
          <h2>Pemulihan: Soul</h2>
        </div>
      </div>

      <SoulView />
    </section>
  );
}
