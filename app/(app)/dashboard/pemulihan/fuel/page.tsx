import type { Metadata } from "next";
import { FuelView } from "@/components/dashboard/pemulihan/fuel-view";

export const metadata: Metadata = {
  title: "Pemulihan — Fuel",
};

export default function PemulihanFuelPage() {
  return (
    <section id="pemulihan-fuel" className="module-section">
      <div className="module-head">
        <div className="module-title-wrap">
          <h2>Pemulihan: Fuel</h2>
        </div>
      </div>

      <FuelView />
    </section>
  );
}
