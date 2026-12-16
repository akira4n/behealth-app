"use client";

import Link from "next/link";
import { useLanding } from "./landing-context";

export function CtaBannerSection() {
  const { openModal } = useLanding();

  return (
    <section className="cta-banner-wrap">
      <div className="wrap">
        <div className="cta-banner">
          <div>
            <h2>Siap mulai hari yang lebih seimbang?</h2>
            <p>Atur 4 kebiasaan ringanmu dalam 15 detik.</p>
          </div>
          <div className="cta-banner-btns">
            <Link href="/register" className="btn btn-primary">
              Mulai Gratis
            </Link>
            <button
              type="button"
              className="btn btn-white"
              onClick={() => openModal("eye")}
            >
              Coba Jeda Mata
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
