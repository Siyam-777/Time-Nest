import React from 'react';

interface LogoProps {
  size?: number;
  className?: string;
  animated?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 48, className = '', animated = false }) => {
  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Outer Glowing Halo */}
      <div
        className={`absolute inset-0 rounded-full bg-gradient-to-tr from-[#00d9ff]/30 via-[#0048cc]/20 to-[#9c27b0]/20 blur-xl opacity-70 ${
          animated ? 'animate-pulse' : ''
        }`}
      />

      {/* SVG Vector Logo Combining Time, Infinity, Nest & Circular Motion */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 drop-shadow-[0_0_12px_rgba(0,217,255,0.6)]"
      >
        <defs>
          <linearGradient id="cyanBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00d9ff" />
            <stop offset="50%" stopColor="#0048cc" />
            <stop offset="100%" stopColor="#b5c4ff" />
          </linearGradient>

          <linearGradient id="neonGlowGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00d9ff" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#0048cc" stopOpacity="0.2" />
          </linearGradient>

          <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Nest Outer Ring Structure */}
        <circle
          cx="50"
          cy="50"
          r="44"
          stroke="url(#cyanBlueGrad)"
          strokeWidth="2.5"
          strokeDasharray="210 60"
          strokeLinecap="round"
          className={animated ? 'origin-center animate-[spin_18s_linear_infinite]' : ''}
        />

        <circle
          cx="50"
          cy="50"
          r="38"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1.5"
          strokeDasharray="180 40"
          className={animated ? 'origin-center animate-[spin_12s_linear_infinite_reverse]' : ''}
        />

        {/* Central Interlocking Infinity Loop + Clock Core */}
        <path
          d="M 32 50 C 32 40, 42 40, 50 50 C 58 60, 68 60, 68 50 C 68 40, 58 40, 50 50 C 42 60, 32 60, 32 50 Z"
          stroke="url(#cyanBlueGrad)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#glowFilter)"
        />

        {/* Time Tick Orbit Dots */}
        <circle cx="50" cy="18" r="3" fill="#00d9ff" className={animated ? 'animate-ping opacity-75' : ''} />
        <circle cx="82" cy="50" r="2.5" fill="#b5c4ff" />
        <circle cx="50" cy="82" r="2.5" fill="#00d9ff" />
        <circle cx="18" cy="50" r="2.5" fill="#0048cc" />

        {/* Clock Center Core Pulse */}
        <circle cx="50" cy="50" r="4" fill="#00d9ff" />
        <circle cx="50" cy="50" r="1.5" fill="#ffffff" />
      </svg>
    </div>
  );
};
