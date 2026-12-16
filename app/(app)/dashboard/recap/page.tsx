import type { Metadata } from "next";
import { RecapView } from "@/components/dashboard/recap/recap-view";

export const metadata: Metadata = {
  title: "BeHealth Recap",
};

export default function RecapPage() {
  return (
    <section
      id="behealth-recap"
      className="module-section"
      aria-labelledby="recap-heading"
    >
      <div className="module-head">
        <div className="module-title-wrap">
          <h2 id="recap-heading">BeHealth Recap</h2>
        </div>
      </div>

      <RecapView />
    </section>
  );
}
