"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

interface StreakFlameIconProps {
  active: boolean;
  size?: "md" | "sm";
  className?: string;
}

export function StreakFlameIcon({
  active,
  size = "md",
  className,
}: StreakFlameIconProps) {
  const uid = useId();
  const outerGradId = `${uid}-flame-outer`;
  const coreGradId = `${uid}-flame-core`;

  return (
    <svg
      width={size === "sm" ? 22 : 38}
      height={size === "sm" ? 22 : 38}
      className={cn(
        "streak-flame-svg",
        size === "sm" ? "streak-flame-sm" : "streak-flame-md",
        active ? "is-lit" : "is-off",
        className
      )}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={outerGradId}
          x1="20"
          y1="5"
          x2="20"
          y2="35"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            offset="0%"
            style={{
              stopColor: active
                ? "var(--flame-outer-start)"
                : "var(--flame-off-outer-start)",
            }}
          />
          <stop
            offset="100%"
            style={{
              stopColor: active
                ? "var(--flame-outer-end)"
                : "var(--flame-off-outer-end)",
            }}
          />
        </linearGradient>

        <linearGradient
          id={coreGradId}
          x1="20"
          y1="17"
          x2="20"
          y2="33"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            offset="0%"
            style={{
              stopColor: active
                ? "var(--flame-core-start)"
                : "var(--flame-off-core)",
            }}
          />
          <stop
            offset="100%"
            style={{
              stopColor: active
                ? "var(--flame-core-end)"
                : "var(--flame-off-core)",
            }}
          />
        </linearGradient>
      </defs>

      {active ? (
        <circle
          cx="20"
          cy="22.5"
          r="15"
          fill="var(--flame-aura)"
          className="streak-flame-aura"
        />
      ) : null}

      <g className="streak-flame-body">
        <path
          d="M20.4 5.2C21.2 9.4 25.4 11.4 27.6 15.6C29.8 19.6 30.8 23.6 29.3 28.2C27.8 32.5 24.3 35.2 20 35.2C14.8 35.2 10.6 31.6 9.9 26.2C9.3 21.8 11.4 17.6 13.7 15.2C13.4 17.6 14.3 19.2 15.4 19.7C14.8 14.2 17.1 8.8 20.4 5.2Z"
          fill={`url(#${outerGradId})`}
        />
        <path
          d="M20.2 17.6C22.4 20.4 25.1 22.8 24.8 26.9C24.5 30.2 22.5 32.4 20 32.4C17.2 32.4 15.2 30.1 15.2 26.8C15.2 23.6 17.4 20.8 20.2 17.6Z"
          fill={`url(#${coreGradId})`}
          className="streak-flame-core"
        />
        <ellipse
          cx="23.4"
          cy="17.8"
          rx="1.5"
          ry="2.9"
          transform="rotate(-18 23.4 17.8)"
          fill="var(--white)"
          fillOpacity={active ? "0.42" : "0.28"}
        />
      </g>
    </svg>
  );
}
