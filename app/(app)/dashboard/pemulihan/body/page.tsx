import type { Metadata } from "next";
import { BodyView } from "@/components/dashboard/pemulihan/body-view";

export const metadata: Metadata = {
  title: "Pemulihan — Body",
};

export default function PemulihanBodyPage() {
  return (
    <section id="pemulihan-body" className="module-section">
      <div className="module-head">
        <div className="module-title-wrap">
          <h2>Pemulihan: Body</h2>
        </div>
      </div>

      <BodyView />
    </section>
  );
}
