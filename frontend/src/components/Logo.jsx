import React from "react";

const Logo = () => {
  return (
    <div className="group w-24 sm:w-30 md:w-44 h-auto flex items-center transition-all duration-300">
      <svg viewBox="0 0 520 180"fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        <defs>
          <radialGradient id="impactGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(90 100) scale(55)">
            <stop offset="0" stopColor="#F97316" />
            <stop offset="1" stopColor="#F97316" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="systemGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(90 100) scale(85)">
            <stop offset="0" stopColor="#38BDF8" stopOpacity="0.12" />
            <stop offset="1" stopColor="#020617" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Aura */}
        <circle cx="90" cy="100" r="85" fill="url(#systemGlow)" />

        {/* Impact glow */}
        <circle
          cx="90"
          cy="100"
          r="55"
          fill="url(#impactGlow)"
          className="opacity-0 group-hover:opacity-100 transition duration-300"
        />

        {/* ANVIL */}
        <g transform="translate(30,95)">
          <path d="M0 30 H130 L115 48 H15 Z" fill="#1E293B" />
          <path d="M15 15 H115 L105 30 H25 Z" fill="#334155" />
          <rect x="25" y="8" width="80" height="5" rx="2" fill="#64748B" />
        </g>

        {/* HAMMER */}
        <g className="origin-[90px_80px] transition-transform duration-300 group-hover:rotate-[-55deg] rotate-[-35deg]">
          <rect x="85" y="25" width="8" height="55" rx="3" fill="#64748B" />
          <rect x="55" y="75" width="60" height="14" rx="4" fill="#94A3B8" />
        </g>

        {/* IMPACT */}
        <circle cx="90" cy="100" r="5" fill="#F97316" />

        {/* TEXT */}
        <text
          x="180"
          y="115"
          fontSize="64"
          fontWeight="900"
          fontStyle="italic"
          letterSpacing="-0.04em"
          fill="#F8FAFC"
          fontFamily="Inter, sans-serif"
          className="select-none"
        >
          REFORGE
        </text>

        {/* Cursor */}
        <rect
          x="420"
          y="90"
          width="14"
          height="14"
          rx="3"
          fill="#F97316"
          className="animate-pulse"
        />
      </svg>
    </div>
  );
};

export default Logo;