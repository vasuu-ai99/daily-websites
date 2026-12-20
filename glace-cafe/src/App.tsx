import React, { useState, useEffect, useCallback, useRef } from 'react';
import { DRINKS } from './data/drinks';
import { InstagramIcon, TikTokIcon } from './components/SocialIcons';
import { OverlayModal, OverlayType } from './components/OverlayModal';
import { FloatingIngredients } from './components/FloatingIngredients';

const AUTO_ROTATE_MS = 4000;

/* ---------- Scroll-reveal wrapper ---------- */
function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    obs.observe(el);
    // Safety: never leave content stuck invisible if the observer never fires.
    const t = window.setTimeout(() => setVisible(true), 2500);
    return () => {
      obs.disconnect();
      window.clearTimeout(t);
    };
  }, []);
  return (
    <div
      ref={ref}
      className={`reveal ${visible ? 'reveal-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ---------- Smooth crossfade cup (no hard cut) ---------- */
function CupStack({ activeId, className = '' }: { activeId: string; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      {DRINKS.map((drink) => (
        <img
          key={drink.id}
          src={drink.image}
          alt={drink.alt}
          referrerPolicy="no-referrer"
          aria-hidden={drink.id !== activeId}
          className={`absolute inset-0 h-full w-full object-contain drop-shadow-[0_24px_42px_rgba(0,0,0,0.68)] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            drink.id === activeId
              ? 'opacity-100 scale-100 rotate-0 blur-0'
              : 'opacity-0 scale-[0.93] -rotate-3 blur-[4px] pointer-events-none'
          }`}
        />
      ))}
    </div>
  );
}

const EXTRA_MENU = [
  { name: 'Cold Brew Reserve', desc: '18-hour slow steep, single-origin beans, served over one large clear cube.', price: '₹260' },
  { name: 'Espresso Tonic', desc: 'Double shot over artisan tonic, orange peel, lots of ice.', price: '₹280' },
  { name: 'Matcha Cloud', desc: 'Ceremonial matcha, steamed milk cloud, touch of vanilla.', price: '₹290' },
  { name: 'Citrus Cooler', desc: 'Sicilian lemon, mint, sparkling water, cold-steeped black tea.', price: '₹230' },
];

const PAIRINGS = [
  { name: 'Butter Croissant', desc: 'Laminated overnight, baked at dawn. Flaky, warm, salted butter.', price: '₹180' },
  { name: 'Basque Cheesecake', desc: 'Burnt top, custard centre. Made for iced coffee.', price: '₹240' },
  { name: 'Almond Biscotti', desc: 'Twice-baked, made for dunking. Goes with everything cold.', price: '₹120' },
];

export default function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState<OverlayType>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [cycleKey, setCycleKey] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [storyInView, setStoryInView] = useState(false);
  const storyRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  const currentDrink = DRINKS[activeIndex];

  const handleSelectDrink = useCallback((index: number) => {
    setActiveIndex((prev) => {
      if (prev === index) return prev;
      setCycleKey((k) => k + 1);
      return index;
    });
  }, []);

  const scrollToId = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  // Preload all hero cutouts, thumbnails and new photos so swaps are instant
  useEffect(() => {
    DRINKS.forEach((drink) => {
      [drink.image, drink.thumbnailImage, drink.photo].forEach((src) => {
        const img = new Image();
        img.src = src;
      });
    });
  }, []);

  // Scroll progress + sticky header state + scroll-driven story drink.
  // The story drink is driven by real scroll position, not by an
  // IntersectionObserver threshold (which was flaky: a tall step rarely
  // reached 55% visibility, so the glass often never changed).
  // Viewport centre crossing the story section maps 0..1 -> drink 0..3.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 40);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? Math.min(1, y / max) : 0);
      const story = storyRef.current;
      if (!story) return;
      const rect = story.getBoundingClientRect();
      const vh = window.innerHeight;
      const centre = vh * 0.5;
      // Story is active while the viewport centre is inside it.
      const inStory = centre >= rect.top && centre <= rect.bottom;
      setStoryInView(inStory);
      if (!inStory) return;
      const progress = Math.min(1, Math.max(0, (centre - rect.top) / rect.height));
      const idx = Math.min(DRINKS.length - 1, Math.floor(progress * DRINKS.length));
      setActiveIndex((prev) => {
        if (prev !== idx) {
          // Defer the cycle-key bump out of the state updater.
          window.setTimeout(() => setCycleKey((k) => k + 1), 0);
        }
        return idx;
      });
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  // Auto-rotate every 4 seconds, pausing on hover, while an overlay is open,
  // or while the scroll story is driving the drink
  useEffect(() => {
    if (isPaused || activeOverlay !== null || storyInView) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % DRINKS.length);
      setCycleKey((k) => k + 1);
    }, AUTO_ROTATE_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, isPaused, activeOverlay, storyInView]);

  const handleImageError = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <div className="relative w-full min-h-[100dvh] bg-[#0E0A07] text-[#F5EFE6] select-none">
      {/* Scroll progress bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 z-[60] h-[2px] bg-[#D8BC98] transition-[width] duration-150 ease-out"
        style={{ width: `${scrollProgress * 100}%` }}
      />

      {/* Dynamic ambient background palette shift + soft dark vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 transition-[background] duration-1000 ease-out"
        style={{
          background: `radial-gradient(circle at 50% 30%, ${currentDrink.bgTintCenter} 0%, ${currentDrink.bgTintOuter} 38%, #0E0A07 76%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 84% at 50% 50%, transparent 44%, rgba(8, 5, 3, 0.72) 100%)',
        }}
      />

      {/* Header — sticky, gains blur + border after scrolling */}
      <header
        className={`sticky top-0 z-40 flex w-full items-center justify-between gap-4 px-5 sm:px-8 lg:px-14 pt-3 pb-2 transition-all duration-300 ${
          scrolled ? 'bg-[#0E0A07]/85 backdrop-blur-md border-b border-[#F5EFE6]/10' : 'bg-transparent'
        }`}
      >
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            handleSelectDrink(0);
          }}
          className="font-display text-[1.45rem] sm:text-[1.6rem] lg:text-[1.75rem] leading-none tracking-[0.02em] text-[#F5EFE6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5EFE6]/60"
        >
          Glacé
        </a>

        <nav aria-label="Primary navigation" className="hidden sm:flex items-center gap-3.5 sm:gap-6 lg:gap-9">
          {(
            [
              { label: 'Home', id: 'home' },
              { label: 'Menu', id: 'menu' },
              { label: 'Story', id: 'story' },
              { label: 'Gallery', id: 'gallery' },
              { label: 'Visit', id: 'visit' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToId(item.id)}
              className="text-[12px] sm:text-[13px] font-light tracking-[0.05em] text-[#F5EFE6]/82 transition-colors duration-200 hover:text-[#F5EFE6] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5EFE6]/60"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setActiveOverlay('order')}
            className="rounded-full border border-[#F5EFE6]/35 bg-[#16110C]/65 px-5 py-1.5 text-[12px] tracking-[0.04em] text-[#F5EFE6] transition-all duration-200 hover:bg-[#F5EFE6]/15 cursor-pointer"
          >
            Order Now
          </button>
        </nav>
        <button
          type="button"
          onClick={() => setActiveOverlay('order')}
          className="sm:hidden rounded-full border border-[#F5EFE6]/35 bg-[#16110C]/65 px-4 py-1.5 text-[12px] tracking-[0.04em] text-[#F5EFE6] cursor-pointer"
        >
          Order Now
        </button>
      </header>

      {/* ============ HERO (100dvh) ============ */}
      <main id="home" className="relative z-10 flex min-h-0 md:min-h-[calc(100dvh-52px)] w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 pt-6 pb-4 md:py-1 flex-col justify-start md:justify-center">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-y-2 md:gap-y-0 md:gap-x-4 lg:gap-x-10 w-full">
          {/* CENTER CUP */}
          <div className="order-1 md:order-2 flex flex-col items-center justify-center relative py-2 md:py-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[1] bg-word-mask px-6 overflow-visible hidden md:flex items-center justify-center"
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

            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-[2] w-[210px] h-[210px] sm:w-[250px] sm:h-[250px] md:w-[240px] md:h-[240px] lg:w-[390px] lg:h-[390px] rounded-full blur-[72px] transition-colors duration-1000 ease-out"
              style={{ backgroundColor: currentDrink.glowColor }}
            />

            <div className="relative z-10 flex flex-col items-center justify-center">
              <div className="relative w-[150px] h-[222px] sm:w-[195px] sm:h-[288px] md:w-[180px] md:h-[min(42vh,272px)] lg:w-[255px] lg:h-[min(50vh,388px)] xl:w-[295px] xl:h-[min(54vh,430px)] flex items-center justify-center">
                <FloatingIngredients
                  key={`ing-${currentDrink.id}-${cycleKey}`}
                  drinkId={currentDrink.id}
                />
                <div className="animate-float-cup relative z-10 w-full h-full flex items-center justify-center">
                  {failedImages[currentDrink.id] ? (
                    <div
                      className="flex h-[78%] w-[68%] flex-col items-center justify-center rounded-b-[28px] rounded-t-[14px] border border-[#F5EFE6]/20 p-5 text-center"
                      style={{
                        background: `linear-gradient(180deg, ${currentDrink.bgTintCenter} 0%, #16100B 100%)`,
                      }}
                    >
                      <span className="font-display text-base text-[#F5EFE6]">{currentDrink.fullTitle}</span>
                    </div>
                  ) : (
                    <CupStack activeId={currentDrink.id} className="w-full h-full" />
                  )}
                </div>
              </div>
              <div
                aria-hidden="true"
                className="animate-float-shadow pointer-events-none absolute -bottom-2 left-1/2 h-4 lg:h-5 w-[64%] rounded-full bg-black/75 blur-[14px]"
              />
            </div>
          </div>

          {/* LEFT COLUMN */}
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
              <div className="mt-4 md:mt-5 lg:mt-7 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setActiveOverlay('order')}
                  className="inline-flex items-center justify-center rounded-full border border-[#F5EFE6]/35 bg-[#16110C]/65 backdrop-blur-sm px-7 md:px-6 lg:px-8 py-2 md:py-2 lg:py-2.5 text-[12.5px] lg:text-[13px] font-normal tracking-[0.04em] text-[#F5EFE6] transition-all duration-200 hover:bg-[#F5EFE6]/15 hover:border-[#F5EFE6]/65 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5EFE6]"
                >
                  Order Now
                </button>
                <span className="font-display text-lg" style={{ color: currentDrink.accentHex }}>
                  {currentDrink.price}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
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

        {/* Thumbnails + socials */}
        <div className="relative z-30 w-full flex flex-col sm:flex-row items-center sm:items-end justify-center md:justify-end gap-2 sm:gap-4 lg:gap-5 pb-3 pt-1">
          <div role="tablist" aria-label="Choose a signature drink" className="flex items-center justify-center gap-2 sm:gap-2.5 lg:gap-3">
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
                  className={`group relative h-[48px] w-[48px] md:h-[44px] md:w-[44px] lg:h-[56px] lg:w-[56px] shrink-0 overflow-hidden transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5EFE6] ${
                    isActive ? 'scale-[1.03] opacity-100' : 'opacity-55 hover:opacity-90 border border-[#F5EFE6]/15'
                  }`}
                  style={{
                    backgroundColor: drink.thumbnailBg,
                    border: isActive ? `1.5px solid ${drink.borderActive}` : undefined,
                    boxShadow: isActive ? '0 8px 22px rgba(0, 0, 0, 0.55)' : undefined,
                  }}
                >
                  {failedImages[thumbKey] ? (
                    <div className="flex h-full w-full items-center justify-center text-[10px] text-[#F5EFE6]/80 px-1 text-center" style={{ background: drink.bgTintCenter }}>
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
                  {isActive && !isPaused && activeOverlay === null && !storyInView && (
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
          <div className="flex items-center gap-3.5 pb-1 text-[#F5EFE6]/65 sm:ml-2">
            <a href="#instagram" onClick={(e) => { e.preventDefault(); setActiveOverlay('contact'); }} aria-label="Glacé on Instagram" className="transition-colors duration-200 hover:text-[#F5EFE6] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5EFE6]/60">
              <InstagramIcon className="w-[16px] h-[16px] lg:w-[17px] lg:h-[17px]" />
            </a>
            <a href="#tiktok" onClick={(e) => { e.preventDefault(); setActiveOverlay('contact'); }} aria-label="Glacé on TikTok" className="transition-colors duration-200 hover:text-[#F5EFE6] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5EFE6]/60">
              <TikTokIcon className="w-[16px] h-[16px] lg:w-[17px] lg:h-[17px]" />
            </a>
          </div>
        </div>
      </main>

      {/* ============ MARQUEE ============ */}
      <div aria-hidden="true" className="relative z-10 overflow-hidden border-y border-[#F5EFE6]/10 py-4">
        <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap">
          {[0, 1].map((dup) => (
            <span key={dup} className="flex items-center gap-8 font-display text-xl md:text-2xl text-[#F5EFE6]/80">
              {DRINKS.map((d) => (
                <span key={`${dup}-${d.id}`} className="flex items-center gap-8">
                  <span>{d.fullTitle}</span>
                  <span className="text-[#D8BC98] text-base">✦</span>
                </span>
              ))}
              <span>Slow Brewed, Served Cold</span>
              <span className="text-[#D8BC98] text-base">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* ============ SCROLL STORY ============ */}
      <section id="story" ref={storyRef} className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-12 md:py-16">
        <Reveal>
          <p className="font-editorial italic text-sm tracking-wide text-[#A89A8C]">Four pours, one slow ritual</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl leading-tight max-w-[22ch]">
            Four pours, <span className="italic" style={{ color: currentDrink.accentHex }}>one slow ritual.</span>
          </h2>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 items-start">
          {/* Sticky glass on desktop only. On mobile it is a normal stacked
              block: a sticky glass would pin over the steps as they scroll
              past and overlap their photos, titles and prices. */}
          <div className="static md:sticky md:top-0 z-10 h-auto md:h-[100dvh] self-start flex flex-col items-center justify-center overflow-visible py-4 md:py-0 mb-2 md:mb-0">
            <div className="relative w-[160px] h-[242px] sm:w-[215px] sm:h-[320px] lg:w-[280px] lg:h-[420px] flex items-center justify-center shrink-0">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute w-[220px] h-[220px] lg:w-[360px] lg:h-[360px] rounded-full blur-[72px] transition-colors duration-1000 ease-out"
                style={{ backgroundColor: currentDrink.glowColor }}
              />
              <FloatingIngredients key={`story-ing-${currentDrink.id}-${cycleKey}`} drinkId={currentDrink.id} />
              <div className="animate-float-cup relative z-10 w-full h-full">
                <CupStack activeId={currentDrink.id} className="w-full h-full" />
              </div>
            </div>
            <p key={`story-name-${currentDrink.id}-${cycleKey}`} className="animate-text-enter mt-2 font-display text-xl md:text-2xl text-center">
              {currentDrink.fullTitle}
            </p>
            <p className="mt-1 text-sm text-[#A99B8E]">{currentDrink.price}</p>
            <div className="mt-4 flex gap-2">
              {DRINKS.map((d, i) => (
                <button
                  key={d.id}
                  type="button"
                  aria-label={d.fullTitle}
                  onClick={() => stepRefs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                  className="h-1.5 rounded-full transition-all duration-500 cursor-pointer"
                  style={{
                    width: i === activeIndex ? 28 : 12,
                    backgroundColor: i === activeIndex ? d.accentHex : 'rgba(245,239,230,0.25)',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Steps */}
          <div>
            {DRINKS.map((drink, i) => (
              <div
                key={drink.id}
                ref={(el) => {
                  stepRefs.current[i] = el;
                }}
                data-step={i}
                className="min-h-[52vh] md:min-h-[78vh] flex flex-col justify-center border-t border-[#F5EFE6]/10 first:border-t-0 py-8"
              >
                <Reveal>
                  <span className="font-display text-5xl md:text-6xl" style={{ color: drink.accentHex }}>
                    0{i + 1}
                  </span>
                  <h3 className="mt-3 font-display text-2xl md:text-3xl leading-tight">{drink.titleLines[0]}<br />{drink.titleLines[1]}</h3>
                  <p className="mt-3 max-w-[38ch] font-body font-light leading-[1.6] text-[#A99B8C]">{drink.description}</p>
                  <div className="mt-4 h-[36vh] md:h-[40vh] overflow-hidden rounded-xl border border-[#F5EFE6]/10">
                    <img
                      src={drink.photo}
                      alt={drink.alt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                  </div>
                  <div className="mt-5 flex items-center gap-4">
                    <span className="font-display text-xl" style={{ color: drink.accentHex }}>{drink.price}</span>
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectDrink(i);
                        setActiveOverlay('order');
                      }}
                      className="rounded-full border border-[#F5EFE6]/35 px-6 py-2 text-[12px] tracking-[0.04em] transition-all duration-200 hover:bg-[#F5EFE6]/15 cursor-pointer"
                    >
                      Order This One
                    </button>
                  </div>
                </Reveal>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ MENU ============ */}
      <section id="menu" className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-16 md:py-24">
        <Reveal>
          <p className="font-editorial italic text-sm tracking-wide text-[#A89A8C]">Cold Bar Selection</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl leading-tight">The Full Menu</h2>
          <p className="mt-3 max-w-[52ch] font-body font-light leading-[1.7] text-[#A89A8C]">
            Four signature pours, four more from the cold bar. Every glass is built to order over crystal-clear ice.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {DRINKS.map((drink, i) => (
            <Reveal key={drink.id} delay={i * 90}>
              <article
                className="group cursor-pointer overflow-hidden rounded-xl border border-[#F5EFE6]/10 bg-[#140F0B] transition-all duration-300 hover:border-[#F5EFE6]/30 hover:-translate-y-1"
                onClick={() => {
                  handleSelectDrink(i);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <div className="overflow-hidden">
                  <img
                    src={drink.photo}
                    alt={drink.alt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[4/5] object-cover transition-all duration-700 ease-out group-hover:scale-110 group-hover:rotate-1"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-lg leading-snug">{drink.fullTitle}</h3>
                    <span className="shrink-0 font-display" style={{ color: drink.accentHex }}>{drink.price}</span>
                  </div>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#A89A8C]">{drink.description}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {EXTRA_MENU.map((item, i) => (
            <Reveal key={item.name} delay={i * 90}>
              <div className="flex h-full flex-col justify-between rounded-xl border border-[#F5EFE6]/10 bg-[#140F0B]/70 p-5 transition-all duration-300 hover:border-[#F5EFE6]/30 hover:-translate-y-1">
                <div>
                  <h3 className="font-display text-lg leading-snug">{item.name}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#A89A8C]">{item.desc}</p>
                </div>
                <span className="mt-4 font-display text-[#D8BC98]">{item.price}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ CRAFT ============ */}
      <section className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-16 md:py-24">
        <Reveal>
          <p className="font-editorial italic text-sm tracking-wide text-[#A89A8C]">How we pour</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl leading-tight">Slow, on purpose.</h2>
        </Reveal>
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { n: '01', t: 'Brew slow', d: 'Espresso pulled to order. Matcha whisked by hand, never from a bottle. Tea cold-steeped for hours, not minutes.' },
            { n: '02', t: 'Chill clear', d: 'One large clear cube, or crystal-clear ice. It melts slow, so the last sip tastes like the first.' },
            { n: '03', t: 'Pour to order', d: 'Nothing sits pre-made. Your glass is built when you ask for it, at the counter, in front of you.' },
          ].map((s, i) => (
            <Reveal key={s.n} delay={i * 120}>
              <div className="rounded-xl border border-[#F5EFE6]/10 bg-[#140F0B]/70 p-6 md:p-7 transition-all duration-300 hover:border-[#F5EFE6]/30 hover:-translate-y-1">
                <span className="font-display text-5xl text-[#D8BC98]/80">{s.n}</span>
                <h3 className="mt-4 font-display text-2xl">{s.t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A89A8C]">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ GALLERY ============ */}
      <section id="gallery" className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-16 md:py-24">
        <Reveal>
          <p className="font-editorial italic text-sm tracking-wide text-[#A89A8C]">From the counter</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl leading-tight">The Gallery</h2>
          <p className="mt-3 max-w-[52ch] font-body font-light leading-[1.7] text-[#A89A8C]">
            Tap a glass to make it the hero pour.
          </p>
        </Reveal>
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {DRINKS.map((drink, i) => (
            <Reveal key={drink.id} delay={i * 90}>
              <figure
                className="group relative cursor-pointer overflow-hidden rounded-xl border border-[#F5EFE6]/10"
                onClick={() => {
                  handleSelectDrink(i);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <img
                  src={drink.photo}
                  alt={drink.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[3/4] object-cover transition-all duration-700 ease-out group-hover:scale-110"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pt-10">
                  <span className="font-display text-base md:text-lg leading-tight block">{drink.fullTitle}</span>
                  <span className="text-xs text-[#F5EFE6]/75">{drink.price}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ PAIRINGS ============ */}
      <section className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-16 md:py-24">
        <Reveal>
          <p className="font-editorial italic text-sm tracking-wide text-[#A89A8C]">Pairs beautifully with</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl leading-tight">Something warm, with something cold.</h2>
        </Reveal>
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-5">
          {PAIRINGS.map((item, i) => (
            <Reveal key={item.name} delay={i * 110}>
              <div className="flex h-full flex-col justify-between rounded-xl border border-[#F5EFE6]/10 bg-[#140F0B]/70 p-6 transition-all duration-300 hover:border-[#F5EFE6]/30 hover:-translate-y-1">
                <div>
                  <h3 className="font-display text-2xl">{item.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#A89A8C]">{item.desc}</p>
                </div>
                <span className="mt-5 font-display text-[#D8BC98]">{item.price}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ VISIT ============ */}
      <section id="visit" className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-16 md:py-24">
        <Reveal>
          <div className="rounded-2xl border border-[#F5EFE6]/10 bg-[#140F0B] p-8 md:p-12 text-center">
            <p className="font-editorial italic text-sm tracking-wide text-[#A89A8C]">Visit the Bar</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl leading-tight">Come thirsty. Leave slow.</h2>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
              <div>
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#A89A8C]">Where</p>
                <p className="mt-2 font-display text-lg leading-snug">42 Rue Saint-Honoré,<br />Courtyard Pavilion</p>
              </div>
              <div>
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#A89A8C]">Hours</p>
                <p className="mt-2 font-display text-lg leading-snug">Daily<br />08:00 – 19:00</p>
              </div>
              <div>
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#A89A8C]">Contact</p>
                <p className="mt-2 font-display text-lg leading-snug">hello@glacecafe.com<br />@glace.cafe</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveOverlay('order')}
              className="mt-10 inline-flex items-center justify-center rounded-full border border-[#F5EFE6]/35 bg-[#16110C]/65 px-8 py-3 text-[13px] tracking-[0.04em] text-[#F5EFE6] transition-all duration-200 hover:bg-[#F5EFE6]/15 hover:border-[#F5EFE6]/65 cursor-pointer"
            >
              Order Now
            </button>
          </div>
        </Reveal>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="relative z-10 border-t border-[#F5EFE6]/10">
        <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-12 md:py-16">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
            <div>
              <p className="font-display text-6xl md:text-8xl leading-none text-[#F5EFE6]/90">Glacé</p>
              <p className="mt-3 font-editorial italic text-lg text-[#A89A8C]">Slow Brewed, Served Cold</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-8 sm:gap-14 text-sm">
              <div>
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#A89A8C]">Explore</p>
                <div className="mt-3 flex flex-col gap-2">
                  {(['menu', 'story', 'gallery', 'visit'] as const).map((id) => (
                    <button key={id} type="button" onClick={() => scrollToId(id)} className="text-left capitalize text-[#F5EFE6]/80 hover:text-[#F5EFE6] cursor-pointer transition-colors">
                      {id}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#A89A8C]">Follow</p>
                <div className="mt-3 flex items-center gap-3.5 text-[#F5EFE6]/65">
                  <a href="#instagram" onClick={(e) => { e.preventDefault(); setActiveOverlay('contact'); }} aria-label="Glacé on Instagram" className="transition-colors hover:text-[#F5EFE6]">
                    <InstagramIcon className="w-[18px] h-[18px]" />
                  </a>
                  <a href="#tiktok" onClick={(e) => { e.preventDefault(); setActiveOverlay('contact'); }} aria-label="Glacé on TikTok" className="transition-colors hover:text-[#F5EFE6]">
                    <TikTokIcon className="w-[18px] h-[18px]" />
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-t border-[#F5EFE6]/10 pt-6 text-xs text-[#A89A8C]">
            <span>© 2026 Glacé Matcha Café. All rights reserved.</span>
            <a href="https://vasux.in" target="_blank" rel="noreferrer" className="hover:text-[#F5EFE6] transition-colors">
              Crafted by vasux.in
            </a>
          </div>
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
