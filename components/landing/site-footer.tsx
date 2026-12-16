const FOOTER_LINKS = [
  { label: "Tentang", href: "#pratinjau" },
  { label: "Fitur", href: "#fitur" },
  { label: "Cara Kerja", href: "#cara-kerja" },
  { label: "Cerita", href: "#cerita" },
  { label: "FAQ", href: "#faq" },
] as const;

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <a href="#beranda" className="brand-logo footer-brand-logo">
              <span className="brand-icon" aria-hidden="true">
                <svg viewBox="0 0 36 36" fill="none">
                  <rect
                    x="2"
                    y="2"
                    width="32"
                    height="32"
                    rx="10"
                    fill="#059669"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="8.5"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <ellipse
                    cx="18"
                    cy="18"
                    rx="4"
                    ry="8.5"
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                  />
                  <line
                    x1="9.5"
                    y1="18"
                    x2="26.5"
                    y2="18"
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                  />
                </svg>
              </span>
              <span className="brand-word">BeHealth</span>
            </a>
            <p>
              Membantu siapa saja menyeimbangkan waktu layar, kesehatan tubuh,
              asupan harian, dan ketenangan pikiran.
            </p>
          </div>

          <nav className="footer-nav" aria-label="Navigasi footer">
            {FOOTER_LINKS.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="footer-bottom">
          <span>&copy; 2026 BeHealth. Semua hak dilindungi.</span>
          <span>Dibuat untuk keseharian yang lebih tenang &amp; sehat.</span>
        </div>
      </div>
    </footer>
  );
}
