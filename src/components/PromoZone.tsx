import {
  ArrowRight,
  BadgeCheck,
  Plus,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { AccessoryItem } from '../types/store';
import { getTranslations, localizeItem, type Language } from '../utils/i18n';
import { computeDiscountPercent, formatCurrency } from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

interface PromoZoneProps {
  items: AccessoryItem[];
  lang: Language;
  variant?: 'light' | 'crimson' | 'forest' | 'slate';
  onInspectItem: (item: AccessoryItem) => void;
  onAddToBag: (item: AccessoryItem) => void;
}

const FLOW_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function PromoZone({
  items,
  lang,
  variant = 'light',
  onInspectItem,
  onAddToBag,
}: PromoZoneProps) {
  const t = getTranslations(lang);
  const isCrimson = variant === 'crimson';
  const isForest = variant === 'forest';
  const isSlate = variant === 'slate';

  if (items.length === 0) {
    return null;
  }

  const safeIndex = 0;
  const spotlightItem = items[safeIndex];
  const localizedSpotlight = localizeItem(spotlightItem, lang);
  const discountPct = computeDiscountPercent(
    spotlightItem.price,
    spotlightItem.originalPrice
  );
  const savings =
    typeof spotlightItem.originalPrice === 'number' &&
    spotlightItem.originalPrice > spotlightItem.price
      ? spotlightItem.originalPrice - spotlightItem.price
      : 0;

  const maxDiscount = items.reduce(
    (max, item) => Math.max(max, computeDiscountPercent(item.price, item.originalPrice)),
    discountPct
  );

  return (
    <motion.div
      aria-label={t.promo.zoneAria}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.48, ease: FLOW_EASE }}
      className="mb-5 md:mb-7"
    >
      {/* Hero Promo Spotlight Banner */}
      <div
        className={`relative overflow-hidden border transition-colors ${
          isCrimson
            ? 'rounded-xl bg-[#EDE5D4] border-[#4A1C21]/18 shadow-sm'
            : isForest
              ? 'rounded-2xl md:rounded-3xl bg-[#E3DAC9] border-[#183630]/18 shadow-sm'
              : isSlate
                ? 'rounded-2xl md:rounded-3xl bg-[#EAE1D0] border-[#263B4A]/18 shadow-sm'
                : 'rounded-2xl md:rounded-3xl bg-[#F4ECE1] border-stone-200/90 shadow-sm'
        }`}
      >
        {/* Full-bleed background product photography on end side */}
        <div
          aria-hidden="true"
          className="absolute inset-0 lg:inset-y-0 lg:end-0 lg:w-[64%] overflow-hidden pointer-events-none"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`promo-hero-bg-${spotlightItem.id}`}
              initial={{ opacity: 0.35, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.25 }}
              transition={{ duration: 0.45, ease: FLOW_EASE }}
              className="w-full h-full"
            >
              <ProductVisual
                item={localizedSpotlight}
                fallbackLabel={t.card.specimenFallback}
                priority
              />
            </motion.div>
          </AnimatePresence>

          {/* Directional editorial fade scrim for guaranteed text legibility */}
          <div
            className={`absolute inset-0 ${
              isCrimson
                ? 'bg-gradient-to-b from-[#EDE5D4]/95 via-[#EDE5D4]/84 to-[#EDE5D4]/94 lg:bg-gradient-to-r ltr:lg:from-[#EDE5D4] ltr:lg:via-[#EDE5D4]/92 ltr:lg:to-transparent rtl:lg:bg-gradient-to-l rtl:lg:from-[#EDE5D4] rtl:lg:via-[#EDE5D4]/92 rtl:lg:to-transparent'
                : isForest
                  ? 'bg-gradient-to-b from-[#E3DAC9]/96 via-[#E3DAC9]/85 to-[#E3DAC9]/94 lg:bg-gradient-to-r ltr:lg:from-[#E3DAC9] ltr:lg:via-[#E3DAC9]/92 ltr:lg:to-transparent rtl:lg:bg-gradient-to-l rtl:lg:from-[#E3DAC9] rtl:lg:via-[#E3DAC9]/92 rtl:lg:to-transparent'
                  : isSlate
                    ? 'bg-gradient-to-b from-[#EAE1D0]/96 via-[#EAE1D0]/85 to-[#EAE1D0]/94 lg:bg-gradient-to-r ltr:lg:from-[#EAE1D0] ltr:lg:via-[#EAE1D0]/92 ltr:lg:to-transparent rtl:lg:bg-gradient-to-l rtl:lg:from-[#EAE1D0] rtl:lg:via-[#EAE1D0]/92 rtl:lg:to-transparent'
                    : 'bg-gradient-to-b from-[#F4ECE1]/95 via-[#F4ECE1]/84 to-[#F4ECE1]/92 lg:bg-gradient-to-r ltr:lg:from-[#F4ECE1] ltr:lg:via-[#F4ECE1]/92 ltr:lg:to-transparent rtl:lg:bg-gradient-to-l rtl:lg:from-[#F4ECE1] rtl:lg:via-[#F4ECE1]/92 rtl:lg:to-transparent'
            }`}
          />
        </div>

        {/* Circular Champagne Discount Seal */}
        {maxDiscount > 0 && (
          <div
            aria-hidden="true"
            className={`hidden sm:flex absolute top-4 end-4 lg:top-5 lg:end-[318px] xl:end-[342px] z-20 w-16 h-16 md:w-[74px] md:h-[74px] rounded-full flex-col items-center justify-center text-center shadow-sm border ${
              isCrimson
                ? 'bg-[#FBF9F3]/95 border-[#4A1C21]/25 text-[#4A1C21]'
                : isForest
                  ? 'bg-[#183630] border-[#E5C690]/75 text-[#E5C690]'
                  : isSlate
                    ? 'bg-[#263B4A] border-[#C78A54]/75 text-[#E8BE8F]'
                    : 'bg-[#EADBC8]/95 border-[#CBB394]/75 text-zinc-950'
            }`}
          >
            <span className="text-[8px] font-semibold uppercase tracking-wider opacity-85">
              {t.promo.upToLabel}
            </span>
            <span className="font-display text-base md:text-lg font-bold leading-none tabular-nums mt-0.5">
              {discountPct}%
            </span>
            <span className="text-[8px] font-semibold uppercase tracking-wider opacity-85 mt-0.5">
              {t.promo.offLabel}
            </span>
          </div>
        )}

        {/* Foreground Two-Column Split: Editorial Left + Elevated Deal Card Right */}
        <div className="relative z-10 p-4 sm:p-6 md:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4 lg:gap-6">
          {/* Left Editorial Column */}
          <div className="max-w-lg flex flex-col items-start">
            <span
              className={`px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase ${
                isCrimson
                  ? 'bg-[#4A1C21] text-[#F7F3E9]'
                  : isForest
                    ? 'bg-[#183630] text-[#E5C690] border border-[#E5C690]/40'
                    : isSlate
                      ? 'bg-[#263B4A] text-[#E8BE8F] border border-[#C78A54]/45'
                      : 'bg-[#E4D1B8] text-[#463119]'
              }`}
            >
              {t.promo.kicker}
            </span>

            <h2
              className={`mt-2.5 text-2xl sm:text-3xl md:text-[38px] font-semibold leading-[1.06] text-balance ${
                isCrimson
                  ? 'font-women-display ltr:tracking-[0.03em]'
                  : 'font-display tracking-tight'
              }`}
            >
              <span
                className={`block ${
                  isCrimson
                    ? 'text-[#261114]'
                    : isForest
                      ? 'text-[#112622]'
                      : isSlate
                        ? 'text-[#1B2B36]'
                        : 'text-zinc-950'
                }`}
              >
                {t.promo.heroLead}
              </span>
              <span
                className={`block ${
                  isCrimson
                    ? 'text-[#4A1C21]'
                    : isForest
                      ? 'text-[#183630]'
                      : isSlate
                        ? 'text-[#985527]'
                        : 'text-[#8C6A43]'
                }`}
              >
                {t.promo.heroAccent}
              </span>
            </h2>

            <p
              className={`mt-2 text-xs sm:text-sm max-w-sm leading-relaxed ${
                isCrimson
                  ? 'text-[#5E4948]'
                  : isForest
                    ? 'text-[#324943]'
                    : isSlate
                      ? 'text-[#3B5160]'
                      : 'text-zinc-700'
              }`}
            >
              {t.promo.subtitle}
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onInspectItem(spotlightItem)}
                className={`min-h-[42px] px-5 py-2.5 rounded-full text-xs font-medium inline-flex items-center gap-2 shadow-sm transition-all active:scale-[0.98] cursor-pointer ${
                  isCrimson
                    ? 'bg-[#4A1C21] text-[#F7F3E9] hover:bg-[#361216]'
                    : isForest
                      ? 'bg-[#183630] text-[#F2EDE3] border border-[#E5C690]/40 hover:bg-[#102621]'
                      : isSlate
                        ? 'bg-[#263B4A] text-[#F4EFE4] border border-[#C78A54]/45 hover:bg-[#1D2F3C]'
                        : 'bg-zinc-950 text-white hover:bg-zinc-800'
                }`}
              >
                <span>{t.promo.shopPieceCta}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
              </button>

              <button
                type="button"
                disabled={spotlightItem.stock <= 0}
                onClick={() => onAddToBag(spotlightItem)}
                aria-label={t.card.addAria(localizedSpotlight.name)}
                className={`min-h-[42px] px-4 py-2.5 rounded-full text-xs font-medium border inline-flex items-center gap-1.5 backdrop-blur-sm transition-all active:scale-[0.98] cursor-pointer ${
                  isCrimson
                    ? 'bg-[#FBF9F3]/90 border-[#4A1C21]/25 text-[#4A1C21] hover:bg-white disabled:opacity-45'
                    : isForest
                      ? 'bg-[#FAF8F4]/92 border-[#183630]/25 text-[#183630] hover:bg-white disabled:opacity-45'
                      : isSlate
                        ? 'bg-[#FAF7F0]/92 border-[#263B4A]/25 text-[#263B4A] hover:bg-white hover:border-[#985527] disabled:opacity-45'
                        : 'bg-white/85 border-stone-300 text-zinc-950 hover:bg-white disabled:opacity-45'
                }`}
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.card.addToBag}</span>
              </button>
            </div>

            {/* Quiet Atelier Trust Row */}
            <div
              className={`mt-4 hidden sm:flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium ${
                isCrimson
                  ? 'text-[#5E4948]'
                  : isForest
                    ? 'text-[#324943]'
                    : isSlate
                      ? 'text-[#3B5160]'
                      : 'text-zinc-700'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                <span>{t.promo.trustAuthentic}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                <span>{t.promo.trustShipping}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                <span>{t.promo.trustCod}</span>
              </span>
            </div>
          </div>

          {/* Right Elevated Spotlight Card */}
          <div
            className={`w-full lg:w-[276px] xl:w-[296px] shrink-0 p-3.5 sm:p-4 border backdrop-blur-md shadow-md ${
              isCrimson
                ? 'rounded-xl bg-[#FBF9F3]/95 border-[#4A1C21]/18 text-[#261114]'
                : isForest
                  ? 'rounded-2xl bg-[#FAF8F4]/95 border-[#183630]/18 text-[#112622]'
                  : isSlate
                    ? 'rounded-2xl bg-[#FAF7F0]/95 border-[#263B4A]/18 text-[#1B2B36]'
                    : 'rounded-2xl bg-[#FAF7F2]/95 border-stone-200/90 text-zinc-950'
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`promo-card-detail-${spotlightItem.id}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: FLOW_EASE }}
              >
                <button
                  type="button"
                  onClick={() => onInspectItem(spotlightItem)}
                  aria-label={t.card.inspectAria(localizedSpotlight.name)}
                  className="w-full text-start group cursor-pointer"
                >
                  <div
                    className={`flex items-center justify-between gap-2 text-[11px] ${
                      isCrimson
                        ? 'text-[#6E5A58]'
                        : isForest
                          ? 'text-[#425B54]'
                          : isSlate
                            ? 'text-[#4D606E]'
                            : 'text-zinc-500'
                    }`}
                  >
                    <span className="truncate">{localizedSpotlight.category}</span>
                    <span className="shrink-0 font-mono tabular-nums">
                      {spotlightItem.sku}
                    </span>
                  </div>

                  <h3
                    className={`mt-0.5 text-base sm:text-lg font-semibold leading-snug truncate group-hover:underline underline-offset-4 ${
                      isCrimson
                        ? 'font-women-display text-[#261114]'
                        : isForest
                          ? 'font-display text-[#112622]'
                          : isSlate
                            ? 'font-display text-[#1B2B36]'
                            : 'font-display text-zinc-950'
                    }`}
                  >
                    {localizedSpotlight.name}
                  </h3>
                  <p
                    className={`text-xs truncate ${
                      isCrimson
                        ? 'text-[#5E4948]'
                        : isForest
                          ? 'text-[#324943]'
                          : isSlate
                            ? 'text-[#3B5160]'
                            : 'text-zinc-600'
                    }`}
                  >
                    {localizedSpotlight.finish}
                  </p>

                  <div dir="ltr" className="mt-2.5 flex items-baseline gap-2.5">
                    <span
                      className={`text-xl sm:text-2xl font-bold tabular-nums whitespace-nowrap ${
                        isCrimson
                          ? 'text-[#261114]'
                          : isForest
                            ? 'text-[#112622]'
                            : isSlate
                              ? 'text-[#1B2B36]'
                              : 'text-zinc-950'
                      }`}
                    >
                      {formatCurrency(spotlightItem.price)}
                    </span>
                    {typeof spotlightItem.originalPrice === 'number' &&
                      spotlightItem.originalPrice > spotlightItem.price && (
                        <span
                          className={`text-xs line-through tabular-nums whitespace-nowrap ${
                            isCrimson
                              ? 'text-[#8A7976]'
                              : isForest
                                ? 'text-[#6B7F79]'
                                : isSlate
                                  ? 'text-[#6B7E8C]'
                                  : 'text-zinc-400'
                          }`}
                        >
                          {formatCurrency(spotlightItem.originalPrice)}
                        </span>
                      )}
                  </div>
                </button>

                {/* 4-Box Atelier Offer Breakdown Strip */}
                <div className="mt-3 grid grid-cols-4 gap-1.5 text-center">
                  <div
                    className={`py-1.5 px-1 rounded-lg border ${
                      isCrimson
                        ? 'bg-[#F4EFE2] border-[#4A1C21]/15'
                        : isForest
                          ? 'bg-[#EFE9DC] border-[#183630]/15'
                          : isSlate
                            ? 'bg-[#EFE7D8] border-[#263B4A]/15'
                            : 'bg-white border-stone-200/85'
                    }`}
                  >
                    <p
                      dir="ltr"
                      className={`text-xs font-bold tabular-nums ${
                        isCrimson
                          ? 'text-[#4A1C21]'
                          : isForest
                            ? 'text-[#183630]'
                            : isSlate
                              ? 'text-[#985527]'
                              : 'text-amber-900'
                      }`}
                    >
                      -{discountPct}%
                    </p>
                    <p
                      className={`text-[9px] uppercase tracking-wider mt-0.5 ${
                        isCrimson
                          ? 'text-[#6E5A58]'
                          : isForest
                            ? 'text-[#425B54]'
                            : isSlate
                              ? 'text-[#4D606E]'
                              : 'text-zinc-500'
                      }`}
                    >
                      {t.promo.offLabel}
                    </p>
                  </div>

                  <div
                    className={`py-1.5 px-1 rounded-lg border ${
                      isCrimson
                        ? 'bg-[#F4EFE2] border-[#4A1C21]/15'
                        : isForest
                          ? 'bg-[#EFE9DC] border-[#183630]/15'
                          : isSlate
                            ? 'bg-[#EFE7D8] border-[#263B4A]/15'
                            : 'bg-white border-stone-200/85'
                    }`}
                  >
                    <p className="text-xs font-bold tabular-nums">
                      {savings > 0 ? savings : '—'}
                    </p>
                    <p
                      className={`text-[9px] uppercase tracking-wider mt-0.5 ${
                        isCrimson
                          ? 'text-[#6E5A58]'
                          : isForest
                            ? 'text-[#425B54]'
                            : isSlate
                              ? 'text-[#4D606E]'
                              : 'text-zinc-500'
                      }`}
                    >
                      {t.promo.saveLabel}
                    </p>
                  </div>

                  <div
                    className={`py-1.5 px-1 rounded-lg border ${
                      isCrimson
                        ? 'bg-[#F4EFE2] border-[#4A1C21]/15'
                        : isForest
                          ? 'bg-[#EFE9DC] border-[#183630]/15'
                          : isSlate
                            ? 'bg-[#EFE7D8] border-[#263B4A]/15'
                            : 'bg-white border-stone-200/85'
                    }`}
                  >
                    <p className="text-xs font-bold tabular-nums">
                      {String(spotlightItem.stock).padStart(2, '0')}
                    </p>
                    <p
                      className={`text-[9px] uppercase tracking-wider mt-0.5 ${
                        isCrimson
                          ? 'text-[#6E5A58]'
                          : isForest
                            ? 'text-[#425B54]'
                            : isSlate
                              ? 'text-[#4D606E]'
                              : 'text-zinc-500'
                      }`}
                    >
                      {t.promo.leftLabel}
                    </p>
                  </div>

                  <div
                    className={`py-1.5 px-1 rounded-lg border ${
                      isCrimson
                        ? 'bg-[#F4EFE2] border-[#4A1C21]/15'
                        : isForest
                          ? 'bg-[#EFE9DC] border-[#183630]/15'
                          : isSlate
                            ? 'bg-[#EFE7D8] border-[#263B4A]/15'
                            : 'bg-white border-stone-200/85'
                    }`}
                  >
                    <p className="text-xs font-bold tabular-nums">
                      {String(safeIndex + 1).padStart(2, '0')}/
                      {String(items.length).padStart(2, '0')}
                    </p>
                    <p
                      className={`text-[9px] uppercase tracking-wider mt-0.5 ${
                        isCrimson
                          ? 'text-[#6E5A58]'
                          : isForest
                            ? 'text-[#425B54]'
                            : isSlate
                              ? 'text-[#4D606E]'
                              : 'text-zinc-500'
                      }`}
                    >
                      {t.promo.pieceLabel}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
