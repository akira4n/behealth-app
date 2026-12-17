"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Check,
  Droplets,
  Eye,
  Minus,
  Plus,
  ShieldCheck,
  Timer,
  Utensils,
} from "lucide-react";
import { useLanding, type PillarTab } from "./landing-context";

const MODULE_META: Record<PillarTab, { path: string; badge: string }> = {
  mata: { path: "Dashboard • Ruang Fokus", badge: "Coba Klik" },
  tubuh: { path: "Dashboard • Pemulihan / Body", badge: "Coba Klik" },
  nutrisi: { path: "Dashboard • Pemulihan / Fuel", badge: "Coba Klik" },
  pikiran: { path: "Dashboard • Pemulihan / Soul", badge: "Pratinjau" },
};

const DIGITAL_DURATIONS = [15, 25, 45] as const;

function DigitalPreview() {
  const { openModal } = useLanding();
  const [mode, setMode] = useState<"focus_work" | "eye_detox">("focus_work");
  const [minutes, setMinutes] = useState<number>(25);

  const isDetox = mode === "eye_detox";

  return (
    <div className="lp-preview-body">
      <div className="lp-mode-switch" role="group" aria-label="Pilih mode fokus">
        <button
          type="button"
          className={`lp-mode-btn${!isDetox ? " is-active-blue" : ""}`}
          onClick={() => setMode("focus_work")}
        >
          <Timer className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Fokus Kerja</span>
        </button>
        <button
          type="button"
          className={`lp-mode-btn${isDetox ? " is-active-emerald" : ""}`}
          onClick={() => setMode("eye_detox")}
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Detox Mata</span>
        </button>
      </div>

      <div className={`lp-timer-card${isDetox ? " is-detox" : ""}`}>
        <div className="lp-timer-top">
          <span className="lp-timer-label">
            {isDetox ? "Istirahat Mata / Detox" : "Sesi Fokus Kerja"}
          </span>
          {!isDetox ? (
            <span className="lp-guard-pill">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              <span>Tab Guard Aktif</span>
            </span>
          ) : (
            <span className="lp-detox-pill">Mode Rileks</span>
          )}
        </div>

        <div className="lp-timer-readout">
          {String(minutes).padStart(2, "0")}:00
        </div>

        <div className="lp-duration-row" role="group" aria-label="Pilih durasi">
          {DIGITAL_DURATIONS.map((dur) => (
            <button
              key={dur}
              type="button"
              className={`lp-dur-chip${minutes === dur ? " active" : ""}`}
              onClick={() => setMinutes(dur)}
            >
              {dur} mnt
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="btn btn-primary btn-sm lp-preview-cta"
        onClick={() => openModal("eye")}
      >
        Coba Jeda Mata 20 Detik &rarr;
      </button>
    </div>
  );
}

interface BodySampleTask {
  id: string;
  title: string;
  metric: string;
  done: boolean;
}

const INITIAL_BODY_TASKS: BodySampleTask[] = [
  { id: "b1", title: "Peregangan Leher & Bahu", metric: "15 menit", done: true },
  { id: "b2", title: "Push-up", metric: "20 rep", done: false },
  { id: "b3", title: "Jalan Santai", metric: "20 menit", done: false },
];

function BodyPreview() {
  const { showToast } = useLanding();
  const [items, setItems] = useState<BodySampleTask[]>(INITIAL_BODY_TASKS);

  const doneCount = items.filter((item) => item.done).length;
  const pct = Math.round((doneCount / items.length) * 100);

  const handleToggle = (id: string) => {
    const next = items.map((item) =>
      item.id === id ? { ...item, done: !item.done } : item
    );
    setItems(next);
    const nextDone = next.filter((item) => item.done).length;
    if (nextDone === next.length) {
      showToast("Mantap! Semua aktivitas Body contoh hari ini tuntas.");
    }
  };

  return (
    <div className="lp-preview-body">
      <div className="lp-body-summary">
        <div className="lp-body-summary-meta">
          <strong>Aktivitas Gerak Hari Ini</strong>
          <span className="status-badge badge-amber">
            {doneCount}/{items.length} Selesai
          </span>
        </div>
        <div className="progress-track lp-mini-track">
          <div
            className="progress-fill fill-amber"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="lp-body-list" role="group" aria-label="Contoh tugas Body">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`lp-body-row${item.done ? " is-done" : ""}`}
            aria-pressed={item.done}
            onClick={() => handleToggle(item.id)}
          >
            <span className="lp-check-box" aria-hidden="true">
              {item.done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : null}
            </span>
            <span className="lp-body-title">{item.title}</span>
            <span className="lp-body-metric">{item.metric}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

type MealSlot = "pagi" | "siang" | "malam";

const MEAL_OPTIONS: { key: MealSlot; label: string }[] = [
  { key: "pagi", label: "Pagi" },
  { key: "siang", label: "Siang" },
  { key: "malam", label: "Malam" },
];

function FuelPreview() {
  const { showToast } = useLanding();
  const [glasses, setGlasses] = useState(5);
  const [meals, setMeals] = useState<Record<MealSlot, boolean>>({
    pagi: true,
    siang: true,
    malam: false,
  });

  const waterPct = Math.round((glasses / 8) * 100);
  const mealsDoneCount = Object.values(meals).filter(Boolean).length;

  const updateGlasses = (delta: number) => {
    const next = Math.max(0, Math.min(8, glasses + delta));
    setGlasses(next);
    if (delta > 0 && next === 8) {
      showToast("Keren! Target minum 2 liter air hari ini tercapai.");
    }
  };

  const toggleMeal = (slot: MealSlot) => {
    setMeals((prev) => ({ ...prev, [slot]: !prev[slot] }));
  };

  return (
    <div className="lp-preview-body">
      <div className="lp-fuel-card">
        <div className="lp-fuel-head">
          <div className="lp-fuel-title-wrap">
            <span className="lp-fuel-icon is-water" aria-hidden="true">
              <Droplets className="h-4 w-4" />
            </span>
            <div>
              <strong>Minum Air &plusmn;2 Liter</strong>
              <small>
                {glasses} / 8 Gelas (&plusmn;{(glasses * 0.25).toFixed(2)}L)
              </small>
            </div>
          </div>

          <div className="lp-stepper">
            <button
              type="button"
              className="lp-step-btn"
              aria-label="Kurangi 1 gelas"
              disabled={glasses <= 0}
              onClick={() => updateGlasses(-1)}
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              className="lp-step-btn is-plus"
              aria-label="Tambah 1 gelas"
              disabled={glasses >= 8}
              onClick={() => updateGlasses(1)}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="progress-track lp-mini-track">
          <div
            className="progress-fill fill-emerald"
            style={{ width: `${waterPct}%` }}
          />
        </div>
      </div>

      <div className="lp-fuel-card">
        <div className="lp-fuel-head">
          <div className="lp-fuel-title-wrap">
            <span className="lp-fuel-icon is-meal" aria-hidden="true">
              <Utensils className="h-4 w-4" />
            </span>
            <div>
              <strong>Makan Bergizi 3x</strong>
              <small>{mealsDoneCount} / 3 Kali Makan</small>
            </div>
          </div>
          <span className="status-badge badge-emerald">
            {mealsDoneCount >= 3 ? "Tuntas" : "Aktif"}
          </span>
        </div>

        <div className="lp-meal-chips" role="group" aria-label="Jadwal makan">
          {MEAL_OPTIONS.map((opt) => {
            const active = meals[opt.key];
            return (
              <button
                key={opt.key}
                type="button"
                className={`lp-meal-chip${active ? " active" : ""}`}
                aria-pressed={active}
                onClick={() => toggleMeal(opt.key)}
              >
                {active ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const SOUL_CATEGORIES = [
  {
    key: "buku",
    label: "Buku",
    image: "/images/soul/buku.png",
  },
  {
    key: "kitab_suci",
    label: "Kitab Suci",
    image: "/images/soul/kitab-suci.png",
  },
  {
    key: "artikel",
    label: "Artikel",
    image: "/images/soul/artikel.png",
  },
] as const;

const SOUL_SAMPLE_LIST = [
  {
    title: "Atomic Habits",
    category: "Buku",
    pages: "12 Halaman",
  },
  {
    title: "Surah Al-Mulk",
    category: "Kitab Suci",
    pages: "3 Halaman",
  },
  {
    title: "Tips Fokus Tanpa Distraksi",
    category: "Artikel",
    pages: "5 Halaman",
  },
] as const;

function SoulPreview() {
  return (
    <div className="lp-preview-body">
      <div className="lp-soul-grid" aria-label="Kategori bacaan Soul">
        {SOUL_CATEGORIES.map((cat) => (
          <div key={cat.key} className="lp-soul-card">
            <Image
              src={cat.image}
              alt={cat.label}
              width={44}
              height={44}
              className="lp-soul-img"
            />
            <span>{cat.label}</span>
          </div>
        ))}
      </div>

      <div className="lp-soul-list-box">
        <div className="lp-soul-list-head">
          <strong>Riwayat Bacaan Hari Ini</strong>
          <span className="status-badge badge-violet">3 Bacaan</span>
        </div>

        <ul className="lp-soul-list">
          {SOUL_SAMPLE_LIST.map((item) => (
            <li key={item.title} className="lp-soul-list-row">
              <div className="lp-soul-row-main">
                <strong className="lp-soul-row-title">{item.title}</strong>
                <span className="lp-soul-row-cat">{item.category}</span>
              </div>
              <span className="lp-soul-row-pages">{item.pages}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function PillarsPreviewStage({ activeKey }: { activeKey: PillarTab }) {
  const meta = MODULE_META[activeKey];

  return (
    <div key={activeKey} className="lp-preview-stage-inner">
      <div className="lp-preview-chrome">
        <span className="lp-preview-path">{meta.path}</span>
        <span className="lp-preview-pill">{meta.badge}</span>
      </div>

      {activeKey === "mata" ? <DigitalPreview /> : null}
      {activeKey === "tubuh" ? <BodyPreview /> : null}
      {activeKey === "nutrisi" ? <FuelPreview /> : null}
      {activeKey === "pikiran" ? <SoulPreview /> : null}
    </div>
  );
}
