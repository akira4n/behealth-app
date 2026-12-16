"use client";

import { useLanding } from "./landing-context";

function ArrowRightIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

export function WhySection() {
  const { jumpToTab } = useLanding();

  return (
    <section id="mengapa" className="section why-section">
      <div className="wrap">
        <div className="section-head-center">
          <h2>Kenapa mantengin layar bikin capek seharian?</h2>
          <p>
            Kelelahan layar diam-diam merembet ke mata, tubuh, dan kualitas
            tidur.
          </p>
        </div>

        <div
          className="why-chain-grid"
          role="group"
          aria-label="Efek domino kelelahan layar"
        >
          <button
            type="button"
            className="why-card why-digital"
            onClick={() => jumpToTab("mata")}
          >
            <div className="why-step-row">
              <span className="why-idx">01</span>
              <span className="why-pillar-name">Digital</span>
            </div>
            <h3>Layar Tanpa Jeda</h3>
            <p>Scroll sebentar, tahu-tahu mata perih dan lupa waktu.</p>
          </button>

          <div className="why-connector" aria-hidden="true">
            <span className="why-arrow">
              <ArrowRightIcon size={16} />
            </span>
          </div>

          <button
            type="button"
            className="why-card why-body"
            onClick={() => jumpToTab("tubuh")}
          >
            <div className="why-step-row">
              <span className="why-idx">02</span>
              <span className="why-pillar-name">Body</span>
            </div>
            <h3>Tubuh Kaku &amp; Lemas</h3>
            <p>Duduk terlalu lama bikin leher tegang dan cepat lesu.</p>
          </button>

          <div className="why-connector" aria-hidden="true">
            <span className="why-arrow">
              <ArrowRightIcon size={16} />
            </span>
          </div>

          <button
            type="button"
            className="why-card why-fuel"
            onClick={() => jumpToTab("nutrisi")}
          >
            <div className="why-step-row">
              <span className="why-idx">03</span>
              <span className="why-pillar-name">Fuel</span>
            </div>
            <h3>Makan &amp; Minum Asal</h3>
            <p>Lupa minum air, lalu cari kopi atau manis biar melek.</p>
          </button>

          <div className="why-connector" aria-hidden="true">
            <span className="why-arrow">
              <ArrowRightIcon size={16} />
            </span>
          </div>

          <button
            type="button"
            className="why-card why-soul"
            onClick={() => jumpToTab("pikiran")}
          >
            <div className="why-step-row">
              <span className="why-idx">04</span>
              <span className="why-pillar-name">Soul</span>
            </div>
            <h3>Pikiran Tetap Ramai</h3>
            <p>Susah tidur malam, besoknya bangun tetap terasa capek.</p>
          </button>
        </div>

        <div className="why-bridge-strip">
          <div>
            <h3>Cukup mulai dari sebuah kebiasaan ringan sehari.</h3>
            <p>Putus rantai lelah ini pelan-pelan tanpa harus sempurna.</p>
          </div>
          <a href="#fitur" className="btn btn-amber">
            Lihat Semua Kebiasaan
            <ArrowRightIcon size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
