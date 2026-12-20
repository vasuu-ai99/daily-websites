import React, { useState, useEffect } from 'react';
import { X, Check, MapPin, Clock, Mail } from 'lucide-react';
import { DrinkItem, DRINKS } from '../data/drinks';

export type OverlayType = 'order' | 'menu' | 'shop' | 'contact' | null;

interface OverlayModalProps {
  activeOverlay: OverlayType;
  currentDrink: DrinkItem;
  onSelectDrink: (index: number) => void;
  onClose: () => void;
}

const SIZES = ['Regular', 'Tall', 'Large'] as const;
const SWEETNESS = ['Unsweetened', 'Light', 'Classic'] as const;

export const OverlayModal: React.FC<OverlayModalProps> = ({
  activeOverlay,
  currentDrink,
  onSelectDrink,
  onClose,
}) => {
  const [size, setSize] = useState<(typeof SIZES)[number]>('Tall');
  const [sweetness, setSweetness] = useState<(typeof SWEETNESS)[number]>('Light');
  const [guestName, setGuestName] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSubmitted(false);
    setGuestName('');
  }, [activeOverlay, currentDrink.id]);

  useEffect(() => {
    if (!activeOverlay) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeOverlay, onClose]);

  if (!activeOverlay) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0E0A07]/75 backdrop-blur-md transition-opacity duration-300"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-md border border-[#F5EFE6]/15 bg-[#140F0B]/95 p-7 sm:p-8 text-[#F5EFE6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full text-[#A89A8C] transition-colors hover:bg-[#F5EFE6]/10 hover:text-[#F5EFE6] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5EFE6]"
        >
          <X className="h-4 w-4" />
        </button>

        {activeOverlay === 'order' && (
          <div>
            {submitted ? (
              <div className="py-6 text-center">
                <div
                  className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border"
                  style={{ borderColor: currentDrink.accentHex, color: currentDrink.accentHex }}
                >
                  <Check className="h-5 w-5" />
                </div>
                <h2 className="font-display text-2xl tracking-tight text-[#F5EFE6]">
                  Prepared to Order
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A89A8C]">
                  Your {size.toLowerCase()} {currentDrink.fullTitle} ({sweetness.toLowerCase()}) is
                  queued{guestName.trim() ? ` for ${guestName.trim()}` : ''}. Ready at the counter in
                  3 minutes.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-7 inline-flex items-center justify-center rounded-full border border-[#F5EFE6]/45 px-7 py-2.5 text-xs tracking-[0.16em] uppercase text-[#F5EFE6] transition-colors hover:border-[#F5EFE6] hover:bg-[#F5EFE6] hover:text-[#0E0A07]"
                >
                  Back to Glacé
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmitted(true);
                }}
              >
                <p
                  className="font-editorial italic text-sm tracking-wide"
                  style={{ color: currentDrink.accentHex }}
                >
                  Made to order over clear ice
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-[1.75rem] leading-tight text-[#F5EFE6]">
                  {currentDrink.fullTitle}
                </h2>

                <div className="mt-6 flex items-center gap-4 border-y border-[#F5EFE6]/10 py-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden bg-[#0E0A07]">
                    <img
                      src={currentDrink.thumbnailImage}
                      alt={currentDrink.alt}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                      style={{ objectPosition: currentDrink.objectPosition ?? 'center' }}
                    />
                  </div>
                  <p className="text-xs leading-relaxed text-[#A89A8C]">
                    {currentDrink.description}
                  </p>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <span className="block text-[11px] tracking-[0.16em] uppercase text-[#A89A8C]">
                      Size
                    </span>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {SIZES.map((option) => {
                        const active = size === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setSize(option)}
                            className={`rounded-full border px-3 py-2 text-xs transition-colors whitespace-nowrap ${
                              active
                                ? 'text-[#0E0A07] border-transparent font-medium'
                                : 'border-[#F5EFE6]/20 text-[#F5EFE6]/80 hover:border-[#F5EFE6]/50'
                            }`}
                            style={
                              active ? { backgroundColor: currentDrink.accentHex } : undefined
                            }
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="block text-[11px] tracking-[0.16em] uppercase text-[#A89A8C]">
                      Sweetness
                    </span>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {SWEETNESS.map((option) => {
                        const active = sweetness === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setSweetness(option)}
                            className={`rounded-full border px-3 py-2 text-xs transition-colors whitespace-nowrap ${
                              active
                                ? 'text-[#0E0A07] border-transparent font-medium'
                                : 'border-[#F5EFE6]/20 text-[#F5EFE6]/80 hover:border-[#F5EFE6]/50'
                            }`}
                            style={
                              active ? { backgroundColor: currentDrink.accentHex } : undefined
                            }
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="guest-name"
                      className="block text-[11px] tracking-[0.16em] uppercase text-[#A89A8C]"
                    >
                      Name for Cup
                    </label>
                    <input
                      id="guest-name"
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Optional"
                      className="mt-2 w-full border border-[#F5EFE6]/20 bg-transparent px-4 py-2.5 text-sm text-[#F5EFE6] placeholder:text-[#A89A8C]/60 focus:border-[#F5EFE6]/60 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-7 w-full rounded-full border border-[#F5EFE6]/55 bg-transparent py-3 text-xs tracking-[0.18em] uppercase text-[#F5EFE6] transition-all duration-200 hover:bg-[#F5EFE6] hover:text-[#0E0A07]"
                >
                  Confirm Pickup
                </button>
              </form>
            )}
          </div>
        )}

        {activeOverlay === 'menu' && (
          <div>
            <p className="font-editorial italic text-sm text-[#A89A8C]">Cold Bar Selection</p>
            <h2 className="mt-1 font-display text-2xl text-[#F5EFE6]">Signature Pours</h2>
            <div className="mt-6 divide-y divide-[#F5EFE6]/10">
              {DRINKS.map((drink, idx) => {
                const isSelected = drink.id === currentDrink.id;
                return (
                  <button
                    key={drink.id}
                    type="button"
                    onClick={() => {
                      onSelectDrink(idx);
                      onClose();
                    }}
                    className="group flex w-full items-center gap-4 py-3.5 text-left transition-colors hover:bg-[#F5EFE6]/[0.03]"
                  >
                    <div
                      className="h-14 w-14 shrink-0 overflow-hidden border transition-colors"
                      style={{
                        borderColor: isSelected ? drink.borderActive : 'rgba(245, 239, 230, 0.14)',
                        backgroundColor: drink.thumbnailBg,
                      }}
                    >
                      <img
                        src={drink.thumbnailImage}
                        alt={drink.alt}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        style={{ objectPosition: drink.objectPosition ?? 'center' }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-base text-[#F5EFE6] truncate">
                        {drink.fullTitle}
                      </p>
                      <p className="mt-0.5 text-xs text-[#A89A8C] line-clamp-1">
                        {drink.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeOverlay === 'shop' && (
          <div>
            <p className="font-editorial italic text-sm text-[#A89A8C]">Small-Batch Pantry</p>
            <h2 className="mt-1 font-display text-2xl text-[#F5EFE6]">Take Glacé Home</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A89A8C]">
              Ceremonial Uji matcha tins, single-origin cold brew concentrate, and hand-pressed
              Sicilian citrus cordials are bottled fresh every Friday at our tasting counter.
            </p>
            <div className="mt-6 space-y-3 border-t border-[#F5EFE6]/10 pt-5 text-sm text-[#F5EFE6]/90">
              <div className="flex items-baseline justify-between">
                <span className="font-display">First-Harvest Matcha Tin</span>
                <span className="text-xs text-[#A89A8C]">30g</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-display">House Espresso Reserve</span>
                <span className="text-xs text-[#A89A8C]">250g</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-display">Sicilian Lemon Infusion</span>
                <span className="text-xs text-[#A89A8C]">500ml</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-7 w-full rounded-full border border-[#F5EFE6]/45 py-2.5 text-xs tracking-[0.16em] uppercase text-[#F5EFE6] transition-colors hover:bg-[#F5EFE6] hover:text-[#0E0A07]"
            >
              Close
            </button>
          </div>
        )}

        {activeOverlay === 'contact' && (
          <div>
            <p className="font-editorial italic text-sm text-[#A89A8C]">Visit the Bar</p>
            <h2 className="mt-1 font-display text-2xl text-[#F5EFE6]">Glacé Matcha Café</h2>
            <div className="mt-6 space-y-4 text-sm text-[#A89A8C]">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D8BC98]" />
                <span>42 Rue Saint-Honoré, Courtyard Pavilion</span>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#D8BC98]" />
                <span>Daily, 08:00 – 19:00</span>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#D8BC98]" />
                <span>hello@glacecafe.com</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-7 w-full rounded-full border border-[#F5EFE6]/45 py-2.5 text-xs tracking-[0.16em] uppercase text-[#F5EFE6] transition-colors hover:bg-[#F5EFE6] hover:text-[#0E0A07]"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
