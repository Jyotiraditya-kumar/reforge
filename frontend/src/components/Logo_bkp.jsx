import React from "react";

const Logo = ({
  className = "",
  style = {},
  width = "100%",
  height = "100%"
}) => {
  return (
    <svg
      viewBox="0 0 1000 300" // Restored horizontal for Navbar integration
      width={width}
      height={height}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
    >
      <defs>
        {/* The Impact Glow - Animated for heat simulation */}
        <radialGradient id="neural-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(100 135) rotate(90) scale(120)">
          <stop offset="0" stopColor="#F97316" />
          <stop offset="0.6" stopColor="#F97316" stopOpacity="0.4" />
          <stop offset="1" stopColor="#F97316" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* The Anvil & Hammer Group (Scaled up to maximize space) */}
      <g transform="translate(15, -10) scale(1.15)">
        
        {/* 1. Impact Glow (Pulses on Hover) */}
        <circle 
          cx="100" cy="145" r="100" 
          fill="url(#neural-glow)" 
          opacity="0" 
          className="transition-opacity duration-300 group-hover:opacity-60" 
        />
        
        {/* 2. Heavy Anvil Foundation */}
        <g transform="translate(20, 100)">
          {/* Solid Slate Base */}
          <path d="M10 60 H150 L160 70 H0 Z" fill="#1e293b" />
          {/* Anvil Body */}
          <path d="M20 40 H140 L150 60 H10 Z" fill="#334155" />
          {/* Upper Anvil Body */}
          <path d="M25 20 H135 L140 40 H20 Z" fill="#475569" />
          {/* Hardened Strike Face */}
          <rect x="25" y="15" width="110" height="5" rx="2" fill="#64748b" />
        </g>

        {/* 3. Heavy Hammer (Aggressive Angle) */}
        <g transform="rotate(-30, 100, 100) scale(1.1)">
          <rect x="95" y="10" width="10" height="70" rx="3" fill="#64748b" />
          <path d="M60 80 H140 L145 90 L140 100 H60 Z" fill="#94A3B8" />
          {/* Hammer Strike Face */}
          <rect x="60" y="95" width="80" height="5" rx="1" fill="#cbd5e1" />
        </g>

        {/* 4. Neural Spark (Moment of Impact) */}
        <g transform="translate(100, 145) scale(1.3)" className="opacity-0 group-hover:opacity-100 transition-opacity">
          {/* central spark core */}
          <circle cx="0" cy="0" r="8" fill="#F97316" />
          
          {/* neural lines spark (animated on hover) */}
          <path 
            d="M0 0 L-15 -15 M0 0 L15 -15 M0 0 L-18 8 M0 0 L18 8 M0 0 L0 -25" 
            stroke="#F97316" 
            strokeWidth="3" 
            strokeLinecap="round" 
            opacity="0.9"
            className="transition-transform group-hover:animate-pulse"
          >
            <animate 
              attributeName="stroke-dasharray" 
              values="0, 50; 50, 0" 
              dur="0.5s" 
              repeatCount="indefinite" 
            />
          </path>
        </g>
      </g>

      {/* Brand Text: FORGE. */}
      <text
        x="280"
        y="190"
        fontFamily="Inter, system-ui, sans-serif"
        fontSize="160"
        fontWeight="900"
        fontStyle="italic"
        letterSpacing="-0.03em"
        fill="#F8FAFC"
      >
        FORGE
      </text>
      
      {/* Terminal Square Accent */}
      <rect x="850" y="145" width="28" height="28" rx="4" fill="#F97316" />
    </svg>
  );
};

export default Logo;