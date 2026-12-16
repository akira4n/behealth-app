"use client";

import { useState } from "react";

const FAQ_ITEMS = [
  {
    question: "Apakah semua fitur BeHealth gratis?",
    answer:
      "Ya, 100% gratis! Seluruh kebiasaan harian, pengingat jeda mata, tiket istirahat, dan kartu Story pencapaian bisa langsung dipakai tanpa biaya.",
  },
  {
    question: "Kalau bolong sehari, apakah progresku hangus?",
    answer:
      "Tidak. Cukup selesaikan 1 dari 4 kebiasaan agar streak ritmemu tetap aman, ditambah 2 tiket hari istirahat gratis per minggu.",
  },
  {
    question: "Apakah harus mengunduh aplikasi besar dulu?",
    answer:
      "Tidak perlu. Langsung buka dari browser HP atau laptop dan atur target kebiasaanmu dalam 15 detik.",
  },
  {
    question: "Apakah catatan pribadiku aman?",
    answer:
      "Semua catatan refleksi hanya untuk dirimu. Kamu juga bisa menyalakan saklar privasi sebelum membagikan Story pencapaian.",
  },
] as const;

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="section faq-section">
      <div className="wrap">
        <div className="section-head-center">
          <h2>Pertanyaan yang Sering Ditanyakan</h2>
          <p>Jawaban singkat sebelum mulai bersama BeHealth.</p>
        </div>

        <div className="faq-list" id="faqList">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <article
                key={item.question}
                className={`faq-item${isOpen ? " open" : ""}`}
              >
                <button
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                >
                  <span>{item.question}</span>
                  <span className="faq-icon" aria-hidden="true">
                    +
                  </span>
                </button>
                <div className="faq-answer" hidden={!isOpen}>
                  <p>{item.answer}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
