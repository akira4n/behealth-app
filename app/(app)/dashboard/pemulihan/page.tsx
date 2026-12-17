import type { Metadata } from "next";
import Link from "next/link";
import { Droplets, Sparkles, Zap } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";

export const metadata: Metadata = {
  title: "Pemulihan",
};

const PEMULIHAN_PILLARS = [
  {
    href: "/dashboard/pemulihan/body",
    title: "Body",
    desc: "Tambah, edit, dan centang aktivitas gerak atau peregangan harianmu.",
    icon: Zap,
    tone: "bg-amber-tint text-amber-ink",
  },
  {
    href: "/dashboard/pemulihan/fuel",
    title: "Fuel",
    desc: "Penuhi 2 target harian: minum air ±2 liter & makan bergizi ±3× sehari.",
    icon: Droplets,
    tone: "bg-emerald-tint text-emerald-ink",
  },
  {
    href: "/dashboard/pemulihan/soul",
    title: "Soul",
    desc: "Catat bacaan Buku, Kitab Suci, atau Artikel beserta judul & halamannya.",
    icon: Sparkles,
    tone: "bg-violet-tint text-violet-ink",
  },
] as const;

export default function PemulihanIndexPage() {
  return (
    <section id="pemulihan" className="module-section">
      <div className="module-head">
        <div className="module-title-wrap">
          <h2>Body, Fuel &amp; Soul</h2>
        </div>
      </div>

      <div className="soul-category-grid">
        {PEMULIHAN_PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <GlassCard className="flex h-full flex-col gap-3">
                <span className={`accordion-icon ${item.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <strong className="font-display text-xl text-slate-strong">
                  {item.title}
                </strong>
                <p className="text-xs font-semibold text-slate-muted">
                  {item.desc}
                </p>
              </GlassCard>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
