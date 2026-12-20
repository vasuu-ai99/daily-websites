import React from 'react';

interface FloatingIngredientsProps {
  drinkId: string;
}

const CoffeeBean: React.FC<{ id: string }> = ({ id }) => (
  <svg viewBox="0 0 64 46" className="w-full h-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)]" aria-hidden="true">
    <defs>
      <radialGradient id={`bean-${id}`} cx="38%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#7A4B2A" />
        <stop offset="48%" stopColor="#432412" />
        <stop offset="100%" stopColor="#1B0D06" />
      </radialGradient>
      <linearGradient id={`beanRim-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(228,186,142,0.45)" />
        <stop offset="55%" stopColor="rgba(228,186,142,0)" />
      </linearGradient>
    </defs>
    <ellipse cx="32" cy="23" rx="28" ry="18.5" fill={`url(#bean-${id})`} />
    <ellipse cx="32" cy="23" rx="27" ry="17.5" fill="none" stroke={`url(#beanRim-${id})`} strokeWidth="1.4" />
    <path
      d="M7 24 C19 16, 28 31, 36 22 C43 14, 51 20, 57 22"
      fill="none"
      stroke="#140903"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      d="M8 23.2 C19.5 15.5, 28.5 30, 36.2 21.2 C43 13.5, 51 19.2, 56 21.2"
      fill="none"
      stroke="rgba(182,126,78,0.28)"
      strokeWidth="0.9"
      strokeLinecap="round"
    />
  </svg>
);

const ChocolateShard: React.FC<{ id: string; variant?: 'chunk' | 'flake' }> = ({
  id,
  variant = 'chunk',
}) => (
  <svg viewBox="0 0 64 56" className="w-full h-full drop-shadow-[0_12px_20px_rgba(0,0,0,0.7)]" aria-hidden="true">
    <defs>
      <linearGradient id={`chocA-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#6B4229" />
        <stop offset="100%" stopColor="#2A160B" />
      </linearGradient>
      <linearGradient id={`chocB-${id}`} x1="100%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#4A2B18" />
        <stop offset="100%" stopColor="#180B05" />
      </linearGradient>
    </defs>
    {variant === 'chunk' ? (
      <>
        <polygon points="10,18 38,6 56,22 46,48 16,44" fill={`url(#chocB-${id})`} />
        <polygon points="10,18 38,6 35,28 16,44" fill={`url(#chocA-${id})`} />
        <polygon points="38,6 56,22 35,28" fill="#7D4F33" opacity="0.72" />
        <polyline
          points="10,18 38,6 56,22"
          fill="none"
          stroke="rgba(220,178,142,0.38)"
          strokeWidth="1.2"
        />
      </>
    ) : (
      <>
        <polygon points="8,30 28,10 58,20 42,44" fill={`url(#chocA-${id})`} />
        <polygon points="28,10 58,20 34,26" fill="#7D5034" opacity="0.65" />
        <polyline
          points="8,30 28,10 58,20"
          fill="none"
          stroke="rgba(225,188,152,0.32)"
          strokeWidth="1"
        />
      </>
    )}
  </svg>
);

const TeaLeaf: React.FC<{ id: string }> = ({ id }) => (
  <svg viewBox="0 0 80 44" className="w-full h-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.55)]" aria-hidden="true">
    <defs>
      <linearGradient id={`leaf-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#94C95E" />
        <stop offset="52%" stopColor="#4F8A30" />
        <stop offset="100%" stopColor="#264D14" />
      </linearGradient>
    </defs>
    <path
      d="M4 26 C18 2, 54 0, 76 14 C62 36, 26 42, 4 26 Z"
      fill={`url(#leaf-${id})`}
    />
    <path
      d="M4 26 C22 18, 48 15, 74 14.5"
      fill="none"
      stroke="rgba(218,244,175,0.45)"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    <path
      d="M22 21 C26 14, 30 11, 34 10 M36 18 C41 12, 46 10, 50 9 M28 21 C33 26, 38 28, 42 29 M44 18 C49 23, 54 25, 58 25"
      fill="none"
      stroke="rgba(205,236,162,0.22)"
      strokeWidth="0.9"
      strokeLinecap="round"
    />
  </svg>
);

const MintLeaf: React.FC<{ id: string }> = ({ id }) => (
  <svg viewBox="0 0 76 46" className="w-full h-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.55)]" aria-hidden="true">
    <defs>
      <linearGradient id={`mint-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#77BA62" />
        <stop offset="50%" stopColor="#3B7F36" />
        <stop offset="100%" stopColor="#1B471A" />
      </linearGradient>
    </defs>
    <path
      d="M5 24 Q14 10 24 12 Q32 4 42 9 Q54 4 64 13 Q72 15 73 21 Q66 29 56 32 Q46 39 36 35 Q24 39 14 31 Z"
      fill={`url(#mint-${id})`}
    />
    <path
      d="M6 24 C24 20, 48 19, 71 21"
      fill="none"
      stroke="rgba(210,242,196,0.42)"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
);

const LemonSlice: React.FC<{ id: string }> = ({ id }) => (
  <svg viewBox="0 0 80 80" className="w-full h-full drop-shadow-[0_12px_22px_rgba(0,0,0,0.62)]" aria-hidden="true">
    <defs>
      <radialGradient id={`lemonPulp-${id}`} cx="50%" cy="46%" r="50%">
        <stop offset="0%" stopColor="#FFF0A8" />
        <stop offset="70%" stopColor="#E9B83A" />
        <stop offset="100%" stopColor="#C48719" />
      </radialGradient>
    </defs>
    <circle cx="40" cy="40" r="37" fill="#E9BD3B" />
    <circle cx="40" cy="40" r="33.5" fill="#F8F1D9" />
    <circle cx="40" cy="40" r="30" fill={`url(#lemonPulp-${id})`} />
    {/* 8 clean citrus segments */}
    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
      <line
        key={angle}
        x1="40"
        y1="40"
        x2={40 + Math.cos((angle * Math.PI) / 180) * 30}
        y2={40 + Math.sin((angle * Math.PI) / 180) * 30}
        stroke="#F8F1D9"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    ))}
    <circle cx="40" cy="40" r="3.8" fill="#FBF5E2" />
    <ellipse cx="29" cy="28" rx="10" ry="4" transform="rotate(-35 29 28)" fill="rgba(255,255,255,0.22)" />
  </svg>
);

export const FloatingIngredients: React.FC<FloatingIngredientsProps> = ({ drinkId }) => {
  if (drinkId === 'iced-latte') {
    const beans = [
      { id: 'l1', style: { top: '14%', left: '-12%', width: '34px', height: '24px', transform: 'rotate(-28deg)' }, cls: 'animate-drift-a blur-[0.4px]' },
      { id: 'l2', style: { top: '34%', left: '-22%', width: '42px', height: '30px', transform: 'rotate(24deg)' }, cls: 'animate-drift-b' },
      { id: 'l3', style: { top: '64%', left: '-16%', width: '30px', height: '22px', transform: 'rotate(-42deg)' }, cls: 'animate-drift-c blur-[1px] opacity-80' },
      { id: 'l4', style: { top: '18%', right: '-14%', width: '38px', height: '27px', transform: 'rotate(36deg)' }, cls: 'animate-drift-b' },
      { id: 'l5', style: { top: '44%', right: '-24%', width: '28px', height: '20px', transform: 'rotate(-18deg)' }, cls: 'animate-drift-a blur-[1.2px] opacity-75' },
      { id: 'l6', style: { top: '70%', right: '-14%', width: '40px', height: '28px', transform: 'rotate(16deg)' }, cls: 'animate-drift-c' },
      { id: 'l7', style: { top: '8%', right: '8%', width: '24px', height: '17px', transform: 'rotate(-14deg)' }, cls: 'animate-drift-a blur-[1.5px] opacity-65 hidden sm:block' },
    ];
    return (
      <div className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
        {beans.map((b) => (
          <div key={b.id} className={`absolute ${b.cls}`} style={b.style}>
            <CoffeeBean id={b.id} />
          </div>
        ))}
      </div>
    );
  }

  if (drinkId === 'iced-mocha') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
        <div className="absolute animate-drift-a" style={{ top: '12%', left: '-16%', width: '40px', height: '35px', transform: 'rotate(-18deg)' }}>
          <ChocolateShard id="c1" variant="chunk" />
        </div>
        <div className="absolute animate-drift-b blur-[0.8px] opacity-85" style={{ top: '42%', left: '-22%', width: '30px', height: '26px', transform: 'rotate(30deg)' }}>
          <ChocolateShard id="c2" variant="flake" />
        </div>
        <div className="absolute animate-drift-c" style={{ top: '68%', left: '-13%', width: '32px', height: '23px', transform: 'rotate(-36deg)' }}>
          <CoffeeBean id="cb1" />
        </div>
        <div className="absolute animate-drift-b" style={{ top: '20%', right: '-16%', width: '36px', height: '31px', transform: 'rotate(24deg)' }}>
          <ChocolateShard id="c3" variant="chunk" />
        </div>
        <div className="absolute animate-drift-a blur-[0.6px]" style={{ top: '48%', right: '-22%', width: '30px', height: '22px', transform: 'rotate(18deg)' }}>
          <CoffeeBean id="cb2" />
        </div>
        <div className="absolute animate-drift-c" style={{ top: '72%', right: '-14%', width: '38px', height: '33px', transform: 'rotate(-22deg)' }}>
          <ChocolateShard id="c4" variant="flake" />
        </div>
        <div className="hidden sm:block absolute animate-drift-a blur-[1.4px] opacity-70" style={{ top: '6%', right: '6%', width: '24px', height: '21px', transform: 'rotate(48deg)' }}>
          <ChocolateShard id="c5" variant="flake" />
        </div>
      </div>
    );
  }

  if (drinkId === 'iced-matcha') {
    const motes = [
      { top: '24%', left: '-8%', size: '5px', opacity: 0.72 },
      { top: '29%', left: '-16%', size: '3.5px', opacity: 0.55 },
      { top: '54%', left: '-12%', size: '6px', opacity: 0.65 },
      { top: '58%', left: '-20%', size: '3px', opacity: 0.45 },
      { top: '22%', right: '-10%', size: '5px', opacity: 0.68 },
      { top: '27%', right: '-18%', size: '3px', opacity: 0.5 },
      { top: '60%', right: '-9%', size: '5.5px', opacity: 0.65 },
      { top: '65%', right: '-19%', size: '3.5px', opacity: 0.48 },
    ];
    return (
      <div className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
        <div className="absolute animate-drift-a" style={{ top: '14%', left: '-18%', width: '56px', height: '31px', transform: 'rotate(-28deg)' }}>
          <TeaLeaf id="m1" />
        </div>
        <div className="absolute animate-drift-c blur-[0.8px] opacity-85" style={{ top: '46%', left: '-24%', width: '44px', height: '24px', transform: 'rotate(20deg)' }}>
          <TeaLeaf id="m2" />
        </div>
        <div className="absolute animate-drift-b" style={{ top: '72%', left: '-14%', width: '48px', height: '26px', transform: 'rotate(-14deg)' }}>
          <TeaLeaf id="m3" />
        </div>
        <div className="absolute animate-drift-b" style={{ top: '18%', right: '-20%', width: '58px', height: '32px', transform: 'rotate(32deg) scaleX(-1)' }}>
          <TeaLeaf id="m4" />
        </div>
        <div className="absolute animate-drift-a" style={{ top: '50%', right: '-22%', width: '46px', height: '25px', transform: 'rotate(-22deg)' }}>
          <TeaLeaf id="m5" />
        </div>
        <div className="hidden sm:block absolute animate-drift-c blur-[1px] opacity-80" style={{ top: '76%', right: '-12%', width: '42px', height: '23px', transform: 'rotate(28deg)' }}>
          <TeaLeaf id="m6" />
        </div>
        {/* Fine matcha powder wisps */}
        {motes.map((m, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-[#8BC359] blur-[1px] animate-drift-b"
            style={{
              top: m.top,
              left: m.left,
              right: m.right,
              width: m.size,
              height: m.size,
              opacity: m.opacity,
            }}
          />
        ))}
      </div>
    );
  }

  // Iced Tea & Sicilian Lemon
  return (
    <div className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
      <div className="absolute animate-drift-a" style={{ top: '10%', left: '-19%', width: '54px', height: '54px', transform: 'rotate(-14deg)' }}>
        <LemonSlice id="l1" />
      </div>
      <div className="absolute animate-drift-b" style={{ top: '38%', left: '-23%', width: '44px', height: '26px', transform: 'rotate(-30deg)' }}>
        <MintLeaf id="mt1" />
      </div>
      <div className="absolute animate-drift-c blur-[0.6px]" style={{ top: '66%', left: '-16%', width: '46px', height: '46px', transform: 'rotate(22deg)' }}>
        <LemonSlice id="l2" />
      </div>
      <div className="absolute animate-drift-b" style={{ top: '16%', right: '-19%', width: '52px', height: '31px', transform: 'rotate(24deg) scaleX(-1)' }}>
        <MintLeaf id="mt2" />
      </div>
      <div className="absolute animate-drift-a" style={{ top: '44%', right: '-24%', width: '56px', height: '56px', transform: 'rotate(18deg)' }}>
        <LemonSlice id="l3" />
      </div>
      <div className="absolute animate-drift-c blur-[0.7px] opacity-90" style={{ top: '72%', right: '-14%', width: '42px', height: '25px', transform: 'rotate(-18deg)' }}>
        <MintLeaf id="mt3" />
      </div>
    </div>
  );
};
