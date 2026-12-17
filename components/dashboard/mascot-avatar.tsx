"use client";

import { useId } from "react";
import type { Gender } from "@/lib/types/dashboard";
import { cn } from "@/lib/utils";

interface MascotAvatarProps {
  gender: Gender;
  className?: string;
}

export function MascotAvatar({ gender, className }: MascotAvatarProps) {
  const uid = useId();
  const outfitGradId = `${uid}-outfit`;
  const skinGradId = `${uid}-skin`;

  if (gender === "female") {
    return (
      <svg
        className={cn("persona-svg", className)}
        viewBox="0 0 280 280"
        fill="none"
        role="img"
        aria-label="Karakter Perempuan"
      >
        <defs>
          <linearGradient
            id={outfitGradId}
            x1="70"
            y1="130"
            x2="210"
            y2="250"
            gradientUnits="userSpaceOnUse"
          >
            <stop
              offset="0%"
              style={{ stopColor: "var(--mascot-sweater-start)" }}
            />
            <stop
              offset="100%"
              style={{ stopColor: "var(--cewek-violet-deep)" }}
            />
          </linearGradient>
          <linearGradient
            id={skinGradId}
            x1="110"
            y1="60"
            x2="170"
            y2="140"
            gradientUnits="userSpaceOnUse"
          >
            <stop
              offset="0%"
              style={{ stopColor: "var(--mascot-skin-start)" }}
            />
            <stop
              offset="100%"
              style={{ stopColor: "var(--mascot-skin-end)" }}
            />
          </linearGradient>
        </defs>
        <ellipse
          cx="140"
          cy="266"
          rx="64"
          ry="9"
          fill="var(--slate)"
          fillOpacity="0.08"
        />
        {/* Shoulder-length hair back */}
        <path
          d="M88 86C88 52 110 34 140 34C170 34 192 52 192 86L196 150C196 160 184 164 176 156L172 122H108L104 156C96 164 84 160 84 150L88 86Z"
          fill="var(--mascot-hair-cewek)"
        />
        <path
          d="M78 232C78 214 98 206 140 206C182 206 202 214 202 232C202 250 176 258 140 258C104 258 78 250 78 232Z"
          fill="var(--slate)"
        />
        <path
          d="M92 162C92 140 112 130 140 130C168 130 188 140 188 162L194 218C194 226 186 232 178 232H102C94 232 86 226 86 218L92 162Z"
          fill={`url(#${outfitGradId})`}
        />
        <circle cx="140" cy="186" r="14" fill="var(--white)" fillOpacity="0.24" />
        <path
          d="M140 178C145 182 146 188 140 194C134 188 135 182 140 178Z"
          fill="var(--white)"
        />
        <path
          d="M94 152C72 164 62 184 70 202C75 212 88 214 96 206"
          stroke="var(--cewek-violet)"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <circle cx="96" cy="205" r="9" fill={`url(#${skinGradId})`} />
        <g className="dash-arm-wave">
          <path
            d="M186 152 Q214 174 224 122"
            stroke="var(--cewek-violet)"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <circle cx="224" cy="118" r="9" fill={`url(#${skinGradId})`} />
        </g>
        <rect
          x="129"
          y="114"
          width="22"
          height="22"
          rx="10"
          fill="var(--mascot-skin-neck)"
        />
        <circle cx="140" cy="86" r="40" fill={`url(#${skinGradId})`} />
        {/* Side bangs + pastel hair clip */}
        <path
          d="M99 82C102 52 120 40 142 40C164 40 180 54 181 80C166 66 150 62 134 66C118 70 107 74 99 82Z"
          fill="var(--mascot-hair-cewek)"
        />
        <rect
          x="160"
          y="54"
          width="14"
          height="5"
          rx="2.5"
          transform="rotate(24 160 54)"
          fill="var(--cewek-rose)"
        />
        <circle
          cx="124"
          cy="88"
          r="11"
          fill="var(--white)"
          fillOpacity="0.35"
          stroke="var(--slate)"
          strokeWidth="2.6"
        />
        <circle
          cx="156"
          cy="88"
          r="11"
          fill="var(--white)"
          fillOpacity="0.35"
          stroke="var(--slate)"
          strokeWidth="2.6"
        />
        <line
          x1="135"
          y1="88"
          x2="145"
          y2="88"
          stroke="var(--slate)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="124" cy="88" r="3" fill="var(--slate)" />
        <circle cx="156" cy="88" r="3" fill="var(--slate)" />
        <circle
          cx="111"
          cy="98"
          r="5"
          fill="var(--cewek-rose)"
          fillOpacity="0.34"
        />
        <circle
          cx="169"
          cy="98"
          r="5"
          fill="var(--cewek-rose)"
          fillOpacity="0.34"
        />
        <path
          d="M131 103C136 109 144 109 149 103"
          stroke="var(--mascot-mouth)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      className={cn("persona-svg", className)}
      viewBox="0 0 280 280"
      fill="none"
      role="img"
      aria-label="Karakter Laki-Laki"
    >
      <defs>
        <linearGradient
          id={outfitGradId}
          x1="70"
          y1="130"
          x2="210"
          y2="250"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            offset="0%"
            style={{ stopColor: "var(--mascot-hoodie-start)" }}
          />
          <stop offset="100%" style={{ stopColor: "var(--emerald-lip)" }} />
        </linearGradient>
        <linearGradient
          id={skinGradId}
          x1="110"
          y1="60"
          x2="170"
          y2="140"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" style={{ stopColor: "var(--mascot-skin-start)" }} />
          <stop offset="100%" style={{ stopColor: "var(--mascot-skin-end)" }} />
        </linearGradient>
      </defs>
      <ellipse
        cx="140"
        cy="266"
        rx="64"
        ry="9"
        fill="var(--slate)"
        fillOpacity="0.08"
      />
      <path
        d="M78 232C78 214 98 206 140 206C182 206 202 214 202 232C202 250 176 258 140 258C104 258 78 250 78 232Z"
        fill="var(--slate)"
      />
      <path
        d="M92 162C92 140 112 130 140 130C168 130 188 140 188 162L194 218C194 226 186 232 178 232H102C94 232 86 226 86 218L92 162Z"
        fill={`url(#${outfitGradId})`}
      />
      <circle cx="140" cy="186" r="14" fill="var(--white)" fillOpacity="0.24" />
      <path
        d="M140 178C145 182 146 188 140 194C134 188 135 182 140 178Z"
        fill="var(--white)"
      />
      <path
        d="M94 152C72 164 62 184 70 202C75 212 88 214 96 206"
        stroke="var(--emerald)"
        strokeWidth="18"
        strokeLinecap="round"
      />
      <circle cx="96" cy="205" r="9" fill={`url(#${skinGradId})`} />
      <g className="dash-arm-wave">
        <path
          d="M186 152 Q214 174 224 122"
          stroke="var(--emerald)"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <circle cx="224" cy="118" r="9" fill={`url(#${skinGradId})`} />
      </g>
      <rect
        x="129"
        y="114"
        width="22"
        height="22"
        rx="10"
        fill="var(--mascot-skin-neck)"
      />
      <circle cx="140" cy="86" r="40" fill={`url(#${skinGradId})`} />
      <path
        d="M99 82C99 54 118 38 142 38C166 38 182 54 182 80C172 68 158 64 140 66C124 68 110 72 99 82Z"
        fill="var(--slate)"
      />
      <circle
        cx="124"
        cy="88"
        r="11"
        fill="var(--white)"
        fillOpacity="0.35"
        stroke="var(--slate)"
        strokeWidth="2.6"
      />
      <circle
        cx="156"
        cy="88"
        r="11"
        fill="var(--white)"
        fillOpacity="0.35"
        stroke="var(--slate)"
        strokeWidth="2.6"
      />
      <line
        x1="135"
        y1="88"
        x2="145"
        y2="88"
        stroke="var(--slate)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="124" cy="88" r="3" fill="var(--slate)" />
      <circle cx="156" cy="88" r="3" fill="var(--slate)" />
      <path
        d="M131 103C136 109 144 109 149 103"
        stroke="var(--mascot-mouth)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
