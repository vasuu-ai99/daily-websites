import React, { useState, useEffect, useCallback } from 'react';
import { DRINKS } from './data/drinks';
import { InstagramIcon, TikTokIcon } from './components/SocialIcons';
import { OverlayModal, OverlayType } from './components/OverlayModal';
import { FloatingIngredients } from './components/FloatingIngredients';

const AUTO_ROTATE_MS = 4000;

export default function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState<OverlayType>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [cycleKey, setCycleKey] = useState(0);

  const currentDrink = DRINKS[activeIndex];

  const handleSelectDrink = useCallback((index: number) => {
    setActiveIndex((prev) => {
      if (prev === index) return prev;
      setCycleKey((k) => k + 1);
      return index;
    });
  }, []);

  // Preload all hero cutouts and thumbnails so swaps are instant
  useEffect(() => {
    DRINKS.forEach((drink) => {
      const hero = new Image();
      hero.src = drink.image;
      const thumb = new Image();
      thumb.src = drink.thumbnailImage;
    });
  }, []);

  // Auto-rotate every 4 seconds, pausing on hover or while an overlay is open
  useEffect(() => {
    if (isPaused || activeOverlay !== null) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % DRINKS.length);
      setCycleKey((k) => k + 1);
    }, AUTO_ROTATE_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, isPaused, activeOverlay]);

  const handleImageError = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <div
      className="relative w-full min-h-[100dvh] md:h-[100dvh] md:max-h-[100dvh] md:overflow-hidden overflow-x-hidden bg-[#0E0A07] text-[#F5EFE6] flex flex-col justify-between select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Dynamic ambient background palette shift + soft dark vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-[background] duration-1000 ease-out"
        style={{
          background: `radial-gradient(circle at 50% 48%, ${currentDrink.bgTintCenter} 0%, ${currentDrink.bgTintOuter} 38%, #0E0A07 76%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 84% at 50% 50%, transparent 44%, rgba(8, 5, 3, 0.72) 100%)',
        }}
      />

      {/* Header — thin, elegant serif wordmark on left, title-case nav links on right */}
      <header className="relative z-30 flex w-full shrink-0 items-center justify-between gap-4 px-5 sm:px-8 lg:px-14 pt-5 pb-2 md:pt-4 md:pb-1 lg:pt-7 lg:pb-2">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            setActiveOverlay(null);
            handleSelectDrink(0);
          }}
          className="font-display text-[1.45rem] sm:text-[1.6rem] lg:text-[1.75rem] leading-none tracking-[0.02em] text-[#F5EFE6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5EFE6]/60"
        >
          Glacé
        </a>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-3.5 sm:gap-6 lg:gap-9"
        >
          {(
            [
              { label: 'Home', key: 'home' },
              { label: 'Menu', key: 'menu' },
              { label: 'Shop', key: 'shop' },
              { label: 'Contact', key: 'contact' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                if (item.key === 'home') {
                  setActiveOverlay(null);
                  handleSelectDrink(0);
                } else {
                  setActiveOverlay(item.key);
                }
              }}
              className="text-[12px] sm:text-[13px] font-light tracking-[0.05em] text-[#F5EFE6]/82 transition-colors duration-200 hover:text-[#F5EFE6] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5EFE6]/60"
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main single-screen hero stage */}
      <main className="relative z-10 flex-1 min-h-0 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-2 md:py-0 flex flex-col justify-center">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-y-5 md:gap-y-0 md:gap-x-4 lg:gap-x-10 w-full">
          {/* CENTER CUP — ordered first on mobile so it anchors the top below header */}
          <div className="order-1 md:order-2 flex flex-col items-center justify-center relative py-2 md:py-0">
            {/* Single-line faint giant background word strictly centered behind the cup only */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[1] bg-word-mask px-6 overflow-visible flex items-center justify-center"
            >
              <span
                key={`bg-${currentDrink.id}-${cycleKey}`}
                className="animate-bg-word font-display font-medium whitespace-nowrap leading-none tracking-[-0.02em] block text-[clamp(1.75rem,8.4vw,2.65rem)] md:text-[clamp(2.35rem,5.4vw,3.9rem)] lg:text-[clamp(3.8rem,6.4vw,6.8rem)]"
                style={{
                  color: currentDrink.bgWordFill,
                  WebkitTextStroke: `1px ${currentDrink.bgWordStroke}`,
                }}
              >
                {currentDrink.bgWordSingleLine}
              </span>
            </div>

            {/* Soft atmospheric color halo behind the transparent cup */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-[2] w-[210px] h-[210px] sm:w-[250px] sm:h-[250px] md:w-[240px] md:h-[240px] lg:w-[390px] lg:h-[390px] rounded-full blur-[72px] transition-colors duration-1000 ease-out"
              style={{ backgroundColor: currentDrink.glowColor }}
            />

            {/* Floating transparent cup + separate floating ingredients */}
            <div className="relative z-10 flex flex-col items-center justify-center">
              <div className="relative w-[195px] h-[290px] sm:w-[225px] sm:h-[330px] md:w-[190px] md:h-[min(48vh,300px)] lg:w-[295px] lg:h-[min(60vh,460px)] xl:w-[335px] xl:h-[min(64vh,520px)] flex items-center justify-center">
                {/* Independent floating ingredients around the cup — never clipped by image edges */}
                <FloatingIngredients
                  key={`ing-${currentDrink.id}-${cycleKey}`}
                  drinkId={currentDrink.id}
                />

                {/* Cup itself with gentle floating motion */}
                <div className="animate-float-cup relative z-10 w-full h-full flex items-center justify-center">
                  <div
                    key={`cup-${currentDrink.id}-${cycleKey}`}
                    className="animate-drink-enter relative w-full h-full flex items-center justify-center"
                  >
                    {failedImages[currentDrink.id] ? (
                      <div
                        className="flex h-[78%] w-[68%] flex-col items-center justify-center rounded-b-[28px] rounded-t-[14px] border border-[#F5EFE6]/20 p-5 text-center"
                        style={{
                          background: `linear-gradient(180deg, ${currentDrink.bgTintCenter} 0%, #16100B 100%)`,
                        }}
                      >
                        <span className="font-display text-base text-[#F5EFE6]">
                          {currentDrink.fullTitle}
                        </span>
                      </div>
                    ) : (
                      <img
                        src={currentDrink.image}
                        alt={currentDrink.alt}
                        referrerPolicy="no-referrer"
                        onError={() => handleImageError(currentDrink.id)}
                        className="h-full w-full object-contain drop-shadow-[0_24px_42px_rgba(0,0,0,0.68)]"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Synced soft floating shadow below the cup */}
              <div
                aria-hidden="true"
                className="animate-float-shadow pointer-events-none absolute -bottom-2 left-1/2 h-4 md:h-4 lg:h-5 w-[64%] rounded-full bg-black/75 blur-[14px]"
              />
            </div>
          </div>

          {/* LEFT COLUMN — drink title, short description, dark translucent pill Order Now button */}
          <div className="order-2 md:order-1 relative z-20 flex flex-col items-center text-center md:items-start md:text-left justify-center md:justify-self-start max-w-[340px] mx-auto md:mx-0">
            <div
              key={`left-${currentDrink.id}-${cycleKey}`}
              className="animate-text-enter flex flex-col items-center md:items-start"
            >
              <h1
                className="font-display font-normal text-[#F5EFE6] leading-[1.06] tracking-[-0.015em]"
                style={{ fontSize: 'clamp(1.65rem, 2.85vw, 3.35rem)' }}
              >
                <span className="block">{currentDrink.titleLines[0]}</span>
                <span className="block">{currentDrink.titleLines[1]}</span>
              </h1>

              <p
                className="mt-3 md:mt-3.5 lg:mt-5 max-w-[30ch] font-body font-light leading-[1.62] text-[#A99B8E]"
                style={{ fontSize: 'clamp(0.78rem, 0.9vw, 0.94rem)' }}
              >
                {currentDrink.description}
              </p>

              <button
                type="button"
                onClick={() => setActiveOverlay('order')}
                className="mt-4 md:mt-5 lg:mt-7 inline-flex items-center justify-center rounded-full border border-[#F5EFE6]/35 bg-[#16110C]/65 backdrop-blur-sm px-7 md:px-6 lg:px-8 py-2 md:py-2 lg:py-2.5 text-[12.5px] lg:text-[13px] font-normal tracking-[0.04em] text-[#F5EFE6] transition-all duration-200 hover:bg-[#F5EFE6]/15 hover:border-[#F5EFE6]/65 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5EFE6]"
              >
                Order Now
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN — italic serif tagline + craft description */}
          <div className="order-3 relative z-20 flex flex-col items-center text-center md:items-end md:text-right justify-center md:justify-self-end max-w-[300px] mx-auto md:mx-0">
            <h2
              className="font-editorial italic font-normal text-[#F5EFE6]/95 leading-[1.15] tracking-[0.005em]"
              style={{ fontSize: 'clamp(1.28rem, 1.9vw, 2.15rem)' }}
            >
              Slow Brewed,
              <br className="hidden md:inline" /> Served Cold
            </h2>

            <p
              className="mt-2 md:mt-3 lg:mt-4 max-w-[26ch] font-body font-light leading-[1.6] text-[#A99B8E]"
              style={{ fontSize: 'clamp(0.76rem, 0.85vw, 0.88rem)' }}
            >
              Small-batch ingredients over crystal-clear ice. Refreshing, smooth and made to order.
            </p>
          </div>
        </div>
      </main>

      {/* Bottom bar inside the single viewport: 4 square thumbnails bottom-right + Instagram & TikTok icons */}
      <footer className="relative z-30 w-full shrink-0 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 pb-5 pt-3 md:pb-4 md:pt-1 lg:pb-7 lg:pt-0 flex flex-col sm:flex-row items-center sm:items-end justify-center md:justify-end gap-3 sm:gap-4 lg:gap-5">
        {/* 4 small square drink thumbnail cards */}
        <div
          role="tablist"
          aria-label="Choose a signature drink"
          className="flex items-center justify-center gap-2 sm:gap-2.5 lg:gap-3"
        >
          {DRINKS.map((drink, index) => {
            const isActive = index === activeIndex;
            const thumbKey = `thumb-${drink.id}`;
            return (
              <button
                key={drink.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={drink.fullTitle}
                title={drink.fullTitle}
                onClick={() => handleSelectDrink(index)}
                className={`group relative h-[52px] w-[52px] md:h-[46px] md:w-[46px] lg:h-[64px] lg:w-[64px] shrink-0 overflow-hidden transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5EFE6] ${
                  isActive
                    ? 'scale-[1.03] opacity-100'
                    : 'opacity-55 hover:opacity-90 border border-[#F5EFE6]/15'
                }`}
                style={{
                  backgroundColor: drink.thumbnailBg,
                  border: isActive ? `1.5px solid ${drink.borderActive}` : undefined,
                  boxShadow: isActive ? '0 8px 22px rgba(0, 0, 0, 0.55)' : undefined,
                }}
              >
                {failedImages[thumbKey] ? (
                  <div
                    className="flex h-full w-full items-center justify-center text-[10px] text-[#F5EFE6]/80 px-1 text-center"
                    style={{ background: drink.bgTintCenter }}
                  >
                    {drink.titleLines[0]}
                  </div>
                ) : (
                  <img
                    src={drink.thumbnailImage}
                    alt={drink.fullTitle}
                    referrerPolicy="no-referrer"
                    onError={() => handleImageError(thumbKey)}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    style={{ objectPosition: drink.objectPosition ?? 'center' }}
                  />
                )}

                {isActive && !isPaused && activeOverlay === null && (
                  <span
                    key={`progress-${drink.id}-${cycleKey}`}
                    aria-hidden="true"
                    className="animate-progress-bar pointer-events-none absolute bottom-0 left-0 h-[2px] w-full"
                    style={{ backgroundColor: drink.borderActive }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom-right corner Instagram and TikTok icons */}
        <div className="flex items-center gap-3.5 pb-1 text-[#F5EFE6]/65 sm:ml-2">
          <a
            href="#instagram"
            onClick={(e) => {
              e.preventDefault();
              setActiveOverlay('contact');
            }}
            aria-label="Glacé on Instagram"
            className="transition-colors duration-200 hover:text-[#F5EFE6] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5EFE6]/60"
          >
            <InstagramIcon className="w-[16px] h-[16px] lg:w-[17px] lg:h-[17px]" />
          </a>
          <a
            href="#tiktok"
            onClick={(e) => {
              e.preventDefault();
              setActiveOverlay('contact');
            }}
            aria-label="Glacé on TikTok"
            className="transition-colors duration-200 hover:text-[#F5EFE6] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5EFE6]/60"
          >
            <TikTokIcon className="w-[16px] h-[16px] lg:w-[17px] lg:h-[17px]" />
          </a>
        </div>
      </footer>

      {/* On-demand modal overlays for Order Now and nav links */}
      <OverlayModal
        activeOverlay={activeOverlay}
        currentDrink={currentDrink}
        onSelectDrink={handleSelectDrink}
        onClose={() => setActiveOverlay(null)}
      />
    </div>
  );
}
