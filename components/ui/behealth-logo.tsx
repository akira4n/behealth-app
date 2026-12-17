import type { SVGProps } from "react";

type LogoVariant = "default" | "footer" | "monochrome";

interface BeHealthLogoProps extends SVGProps<SVGSVGElement> {
  variant?: LogoVariant;
}

export function BeHealthLogo({
  variant = "default",
  ...props
}: BeHealthLogoProps) {
  if (variant === "monochrome") {
    return (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" {...props}>
        <rect
          x="4"
          y="4"
          width="56"
          height="56"
          rx="18"
          fill="currentColor"
          opacity="0.18"
        />
        <rect x="15" y="15" width="14" height="14" rx="7" fill="currentColor" />
        <rect
          x="35"
          y="15"
          width="14"
          height="14"
          rx="7"
          fill="currentColor"
          fillOpacity="0.88"
        />
        <rect
          x="15"
          y="35"
          width="14"
          height="14"
          rx="7"
          fill="currentColor"
          fillOpacity="0.88"
        />
        <rect
          x="35"
          y="35"
          width="14"
          height="14"
          rx="7"
          fill="currentColor"
          fillOpacity="0.6"
        />
      </svg>
    );
  }

  const isFooter = variant === "footer";

  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" {...props}>
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="18"
        fill={isFooter ? "var(--emerald-lip)" : "var(--emerald)"}
        stroke={isFooter ? "var(--white)" : undefined}
        strokeWidth={isFooter ? "2.5" : undefined}
      />
      <rect x="15" y="15" width="14" height="14" rx="7" fill="var(--white)" />
      <rect
        x="35"
        y="15"
        width="14"
        height="14"
        rx="7"
        fill="var(--white)"
        fillOpacity="0.88"
      />
      <rect
        x="15"
        y="35"
        width="14"
        height="14"
        rx="7"
        fill="var(--white)"
        fillOpacity="0.88"
      />
      <rect x="35" y="35" width="14" height="14" rx="7" fill="var(--amber)" />
    </svg>
  );
}
