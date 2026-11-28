import React from 'react';

/**
 * AmbientCreamGlow
 * Spector-inspired soft, luminous rotating silk-gold ambient aura.
 * Renders large blurred radial orbs gently swirling and breathing behind all text, numbers, and cards
 * across warm cream surfaces, with an ultra-fine tactile luxury silk grain texture.
 */
export const AmbientCreamGlow: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Orb 1: Upper right champagne-gold swirling aura */}
      <div
        className="absolute -top-[12%] -right-[8%] w-[620px] h-[620px] sm:w-[780px] sm:h-[780px] lg:w-[960px] lg:h-[960px] rounded-full transform-gpu will-change-transform animate-ambient-swirl-1"
        style={{
          background:
            'radial-gradient(circle at 40% 40%, rgba(255, 224, 168, 0.35) 0%, rgba(197, 164, 109, 0.22) 42%, rgba(218, 184, 122, 0.12) 65%, transparent 75%)',
          filter: 'blur(100px)',
        }}
      />

      {/* Orb 2: Lower left warm amber & wheat-gold breathing aura */}
      <div
        className="absolute -bottom-[15%] -left-[10%] w-[680px] h-[680px] sm:w-[840px] sm:h-[840px] lg:w-[1020px] lg:h-[1020px] rounded-full transform-gpu will-change-transform animate-ambient-swirl-2"
        style={{
          background:
            'radial-gradient(circle at 55% 55%, rgba(218, 184, 122, 0.26) 0%, rgba(255, 235, 196, 0.32) 38%, rgba(197, 164, 109, 0.16) 62%, transparent 76%)',
          filter: 'blur(120px)',
        }}
      />

      {/* Orb 3: Central floating silk-gold orbital glow */}
      <div
        className="absolute top-[32%] left-[24%] w-[520px] h-[520px] sm:w-[680px] sm:h-[680px] lg:w-[820px] lg:h-[820px] rounded-full transform-gpu will-change-transform animate-ambient-swirl-3"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(255, 224, 168, 0.28) 0%, rgba(197, 164, 109, 0.18) 46%, transparent 72%)',
          filter: 'blur(110px)',
        }}
      />

      {/* Ultra-fine subtle luxury grain/silk tactile texture overlay matching Spector */}
      <div
        className="absolute inset-0 opacity-[0.03] mix-blend-multiply pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.78' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
};
