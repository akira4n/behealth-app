"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BeHealthLogo } from "@/components/ui/behealth-logo";

const NAV_ITEMS = [
  { id: "pratinjau", label: "Tentang", href: "#pratinjau" },
  { id: "fitur", label: "Fitur", href: "#fitur" },
  { id: "cara-kerja", label: "Cara Kerja", href: "#cara-kerja" },
  { id: "cerita", label: "Cerita", href: "#cerita" },
  { id: "faq", label: "FAQ", href: "#faq" },
] as const;

export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    const ids = ["beranda", ...NAV_ITEMS.map((item) => item.id)];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (!visible) return;
        const id = visible.target.id;
        setActiveSection(id === "beranda" ? null : id);
      },
      {
        rootMargin: "-28% 0px -55% 0px",
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <a
          href="#beranda"
          className="brand-logo"
          aria-label="BeHealth Beranda"
          onClick={() => setActiveSection(null)}
        >
          <span className="brand-icon" aria-hidden="true">
            <BeHealthLogo />
          </span>
          <span className="brand-word">BeHealth</span>
        </a>

        <nav className="main-nav" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={isActive ? "active" : undefined}
                aria-current={isActive ? "location" : undefined}
                onClick={() => setActiveSection(item.id)}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="header-actions">
          <Link href="/login" className="nav-login-btn">
            Masuk
          </Link>
          <Link href="/register" className="btn btn-primary btn-sm">
            Mulai Gratis
          </Link>
          <button
            type="button"
            className="hamburger-btn"
            id="hamburgerBtn"
            aria-label="Buka menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      <div className="mobile-drawer" id="mobileDrawer" hidden={!isMenuOpen}>
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              className={`drawer-link${isActive ? " active" : ""}`}
              aria-current={isActive ? "location" : undefined}
              onClick={() => {
                setActiveSection(item.id);
                setIsMenuOpen(false);
              }}
            >
              {item.label}
            </a>
          );
        })}
        <div className="drawer-actions">
          <Link
            href="/login"
            className="btn btn-white"
            onClick={() => setIsMenuOpen(false)}
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className="btn btn-primary"
            onClick={() => setIsMenuOpen(false)}
          >
            Mulai Gratis
          </Link>
        </div>
      </div>
    </header>
  );
}
