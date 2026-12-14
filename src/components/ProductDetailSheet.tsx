import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import type { AccessoryItem } from '../types/store';
import {
  getDivisionLabel,
  getTranslations,
  localizeItem,
  type Language,
} from '../utils/i18n';
import {
  isImgbbPageUrl,
  PRODUCT_IMAGE_PLACEHOLDER,
  warnImageLoadFailure,
} from '../utils/catalogApi';
import {
  computeDiscountPercent,
  formatCurrency,
  formatSubCategoryLabel,
  nextCardIndex,
} from '../utils/storeLogic';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ProductVisual } from './ProductVisual';

interface ProductDetailSheetProps {
  item: AccessoryItem;
  lang: Language;
  cartCount?: number;
  onChangeLanguage: (lang: Language) => void;
  onClose: () => void;
  onAddToBag: (item: AccessoryItem) => void;
  onOpenBag?: () => void;
}

export function ProductDetailSheet({
  item,
  lang,
  cartCount = 0,
  onChangeLanguage,
  onClose,
  onAddToBag,
  onOpenBag,
}: ProductDetailSheetProps) {
  const t = getTranslations(lang);
  const localized = localizeItem(item, lang);
  const isCrimson = item.division === 'women';
  const isForest = item.division === 'men';
  const isSlate = item.division === 'pochettes';
  const themeVariant = isCrimson
    ? 'crimson'
    : isForest
      ? 'forest'
      : isSlate
        ? 'slate'
        : 'light';
  const divisionTitle = getDivisionLabel(item.division, lang);

  const gallery =
    item.galleryImages && item.galleryImages.length > 0
      ? item.galleryImages
      : item.imageUrl
        ? [item.imageUrl]
        : [];
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [clickPulse, setClickPulse] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setActiveImgIdx(0);
    setSlideDirection(1);
    setClickPulse(0);
    setJustAdded(false);
  }, [item.id]);

  useEffect(() => {
    if (clickPulse === 0) return;
    setJustAdded(true);
    const timer = window.setTimeout(() => {
      setJustAdded(false);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [clickPulse]);

  const handlePrimaryAdd = () => {
    if (item.stock <= 0) return;
    setClickPulse((n) => n + 1);
    onAddToBag(item);
  };

  const activeImage = gallery[activeImgIdx] ?? item.imageUrl;
  const visualItem =
    activeImage && activeImage !== localized.imageUrl
      ? { ...localized, imageUrl: activeImage }
      : localized;
  const hasGallery = gallery.length > 1;

  const stepSlide = (direction: 'prev' | 'next') => {
    if (!hasGallery) return;
    setSlideDirection(direction === 'next' ? 1 : -1);
    setActiveImgIdx((prev) => nextCardIndex(prev, gallery.length, direction));
  };

  const selectSlide = (idx: number) => {
    if (idx === activeImgIdx) return;
    setSlideDirection(idx > activeImgIdx ? 1 : -1);
    setActiveImgIdx(idx);
  };

  return (
    <section
      aria-labelledby="pdp-title"
      className="max-w-6xl mx-auto px-4 md:px-8 pt-3 pb-24 md:py-7"
    >
      {/* Top Page Utility Bar (hidden on sub-pages) */}
      <div
        aria-hidden="true"
        className={`hidden items-center justify-between gap-3 pb-3 mb-4 md:pb-4 md:mb-6 border-b ${
          isCrimson
            ? 'border-[#4A1C21]/15'
            : isForest
              ? 'border-[#183630]/15'
              : isSlate
                ? 'border-[#263B4A]/15'
                : 'border-zinc-200/80'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.pdp.backToStore(divisionTitle)}
          title={t.pdp.backToStore(divisionTitle)}
          className={`hidden w-10 h-10 border items-center justify-center transition-colors cursor-pointer ${
            isCrimson
              ? 'rounded-lg bg-[#FBF9F3] border-[#4A1C21]/20 text-[#4A1C21] hover:bg-[#EFEAD8]'
              : isForest
                ? 'rounded-xl bg-[#FAF8F4] border-[#183630]/20 text-[#183630] hover:bg-[#E3DAC9]'
                : isSlate
                  ? 'rounded-xl bg-[#FAF7F0] border-[#263B4A]/20 text-[#263B4A] hover:bg-[#EAE1D0]'
                  : 'rounded-xl bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50'
          }`}
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
        </button>

        <LanguageSwitcher
          lang={lang}
          variant={themeVariant}
          onChange={onChangeLanguage}
        />
      </div>

      {/* Main Two-Column Editorial Product Page */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-start">
        <div className="lg:col-span-6 space-y-3">
          <div
            role={hasGallery ? 'region' : undefined}
            aria-roledescription={hasGallery ? 'carousel' : undefined}
            aria-label={hasGallery ? t.card.photoGalleryAria : undefined}
            tabIndex={hasGallery ? 0 : undefined}
            onKeyDown={(e) => {
              if (!hasGallery) return;
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                stepSlide('next');
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                stepSlide('prev');
              }
            }}
            className={`relative group w-full overflow-hidden border select-none focus-visible:outline-2 focus-visible:outline-offset-2 ${
              hasGallery || item.division === 'pochettes' || item.category === 'Eyewear'
                ? 'aspect-square'
                : 'aspect-[4/3] max-h-[340px] sm:max-h-none'
            } ${
              isCrimson
                ? 'rounded-lg bg-[#EFEAD8] border-[#4A1C21]/18 focus-visible:outline-[#4A1C21]'
                : isForest
                  ? 'rounded-2xl bg-[#EAE2D3] border-[#183630]/18 focus-visible:outline-[#183630]'
                  : isSlate
                    ? 'rounded-2xl bg-[#EAE1D0] border-[#263B4A]/18 focus-visible:outline-[#263B4A]'
                    : 'rounded-2xl bg-zinc-50 border-zinc-200/80 focus-visible:outline-zinc-900'
            }`}
          >
            <AnimatePresence initial={false} mode="wait" custom={slideDirection}>
              <motion.div
                key={`pdp-slide-${activeImgIdx}-${activeImage ?? 'placeholder'}`}
                custom={slideDirection}
                initial={hasGallery ? { opacity: 0.45, x: slideDirection * 36 } : false}
                animate={{ opacity: 1, x: 0 }}
                exit={hasGallery ? { opacity: 0.35, x: -slideDirection * 36 } : undefined}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                drag={hasGallery ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={(_e, info) => {
                  if (!hasGallery) return;
                  if (info.offset.x < -40 || info.velocity.x < -300) {
                    stepSlide('next');
                  } else if (info.offset.x > 40 || info.velocity.x > 300) {
                    stepSlide('prev');
                  }
                }}
                className={`w-full h-full ${hasGallery ? 'cursor-grab active:cursor-grabbing' : ''}`}
              >
                <ProductVisual
                  item={visualItem}
                  fallbackLabel={t.card.specimenFallback}
                  fit="contain"
                  priority
                />
              </motion.div>
            </AnimatePresence>

            {hasGallery && (
              <>
                <button
                  type="button"
                  onClick={() => stepSlide('prev')}
                  aria-label={t.card.prevAria}
                  className={`absolute start-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full shadow-md border flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                    isCrimson
                      ? 'bg-[#FBF9F3]/95 text-[#4A1C21] border-[#4A1C21]/20 hover:bg-[#4A1C21] hover:text-[#F7F3E9]'
                      : isForest
                        ? 'bg-[#FAF8F4]/95 text-[#183630] border-[#183630]/20 hover:bg-[#183630] hover:text-[#F2EDE3]'
                        : isSlate
                          ? 'bg-[#FAF7F0]/95 text-[#263B4A] border-[#263B4A]/20 hover:bg-[#263B4A] hover:text-[#F4EFE4]'
                          : 'bg-white/95 text-zinc-900 border-zinc-200 hover:bg-zinc-950 hover:text-white'
                  }`}
                >
                  <ChevronLeft className="w-5 h-5 rtl:rotate-180" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => stepSlide('next')}
                  aria-label={t.card.nextAria}
                  className={`absolute end-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full shadow-md border flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                    isCrimson
                      ? 'bg-[#FBF9F3]/95 text-[#4A1C21] border-[#4A1C21]/20 hover:bg-[#4A1C21] hover:text-[#F7F3E9]'
                      : isForest
                        ? 'bg-[#FAF8F4]/95 text-[#183630] border-[#183630]/20 hover:bg-[#183630] hover:text-[#F2EDE3]'
                        : isSlate
                          ? 'bg-[#FAF7F0]/95 text-[#263B4A] border-[#263B4A]/20 hover:bg-[#263B4A] hover:text-[#F4EFE4]'
                          : 'bg-white/95 text-zinc-900 border-zinc-200 hover:bg-zinc-950 hover:text-white'
                  }`}
                >
                  <ChevronRight className="w-5 h-5 rtl:rotate-180" aria-hidden="true" />
                </button>

                <span
                  dir="ltr"
                  className={`pointer-events-none absolute top-3 end-3 z-10 px-2.5 py-1 rounded-full text-[11px] font-medium tabular-nums backdrop-blur-xs ${
                    isCrimson
                      ? 'bg-[#261114]/75 text-[#FBF9F3]'
                      : isForest
                        ? 'bg-[#112622]/75 text-[#FAF8F4]'
                        : isSlate
                          ? 'bg-[#1B2B36]/80 text-[#FAF7F0]'
                          : 'bg-zinc-950/75 text-white'
                  }`}
                >
                  {activeImgIdx + 1} / {gallery.length}
                </span>

                <div className="absolute bottom-3 inset-x-0 z-10 flex items-center justify-center gap-1.5 pointer-events-none">
                  <div
                    className={`pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full backdrop-blur-xs border ${
                      isCrimson
                        ? 'bg-[#FBF9F3]/85 border-[#4A1C21]/15'
                        : isForest
                          ? 'bg-[#FAF8F4]/85 border-[#183630]/15'
                          : isSlate
                            ? 'bg-[#FAF7F0]/85 border-[#263B4A]/15'
                            : 'bg-white/85 border-zinc-200/80'
                    }`}
                  >
                    {gallery.map((src, idx) => {
                      const active = idx === activeImgIdx;
                      return (
                        <button
                          key={`dot-${src}`}
                          type="button"
                          onClick={() => selectSlide(idx)}
                          aria-label={t.card.selectPhotoAria(idx + 1, gallery.length)}
                          aria-pressed={active}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            active
                              ? isCrimson
                                ? 'w-5 bg-[#4A1C21]'
                                : isForest
                                  ? 'w-5 bg-[#183630]'
                                  : isSlate
                                    ? 'w-5 bg-[#263B4A]'
                                    : 'w-5 bg-zinc-950'
                              : isCrimson
                                ? 'w-2 bg-[#4A1C21]/30 hover:bg-[#4A1C21]/55'
                                : isForest
                                  ? 'w-2 bg-[#183630]/30 hover:bg-[#183630]/55'
                                  : isSlate
                                    ? 'w-2 bg-[#263B4A]/30 hover:bg-[#263B4A]/55'
                                    : 'w-2 bg-zinc-400/60 hover:bg-zinc-600'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {hasGallery && (
            <div
              role="group"
              aria-label={t.card.photoGalleryAria}
              className={`grid gap-2 sm:gap-2.5 ${
                gallery.length <= 4 ? 'grid-cols-4' : 'grid-cols-6'
              }`}
            >
              {gallery.map((src, idx) => {
                const active = idx === activeImgIdx;
                return (
                  <button
                    key={src}
                    type="button"
                    onClick={() => selectSlide(idx)}
                    aria-pressed={active}
                    aria-label={t.card.selectPhotoAria(idx + 1, gallery.length)}
                    className={`aspect-square overflow-hidden border transition-all cursor-pointer ${
                      isCrimson
                        ? 'rounded-md bg-[#EFEAD8]'
                        : isForest
                          ? 'rounded-xl bg-[#EAE2D3]'
                          : isSlate
                            ? 'rounded-xl bg-[#EAE1D0]'
                            : 'rounded-xl bg-zinc-50'
                    } ${
                      active
                        ? isCrimson
                          ? 'border-[#4A1C21] ring-2 ring-[#4A1C21]'
                          : isForest
                            ? 'border-[#183630] ring-2 ring-[#183630]'
                            : isSlate
                              ? 'border-[#263B4A] ring-2 ring-[#263B4A]'
                              : 'border-zinc-950 ring-2 ring-zinc-950'
                        : isCrimson
                          ? 'border-[#4A1C21]/20 opacity-75 hover:opacity-100'
                          : isForest
                            ? 'border-[#183630]/20 opacity-75 hover:opacity-100'
                            : isSlate
                              ? 'border-[#263B4A]/20 opacity-80 hover:opacity-100 hover:border-[#985527]/55'
                              : 'border-zinc-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={
                        isImgbbPageUrl(src)
                          ? (warnImageLoadFailure(src, 'ibb.co page URL is not a direct image URL'),
                            PRODUCT_IMAGE_PLACEHOLDER)
                          : src.trim()
                      }
                      alt={`${localized.name} ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.dataset.triedFallback) {
                          warnImageLoadFailure(src);
                          target.dataset.triedFallback = 'true';
                          target.src = PRODUCT_IMAGE_PLACEHOLDER;
                        }
                      }}
                      className="w-full h-full object-contain object-center"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 flex flex-col gap-3.5 md:gap-5">
          <div>
            <div
              className={`flex flex-wrap items-center gap-2 text-xs ${
                isCrimson
                  ? 'text-[#6E5A58]'
                  : isForest
                    ? 'text-[#425B54]'
                    : isSlate
                      ? 'text-[#4D606E]'
                      : 'text-zinc-500'
              }`}
            >
              <span>{divisionTitle}</span>
              <span aria-hidden="true">·</span>
              <span>{localized.category}</span>
              {item.subCategory && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{formatSubCategoryLabel(item.subCategory)}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span dir="ltr" className="font-mono tabular-nums">
                {item.sku}
              </span>
            </div>

            <h1
              id="pdp-title"
              className={`text-2xl sm:text-3xl md:text-4xl font-semibold mt-1 ${
                isCrimson
                  ? 'font-women-display text-[#261114] ltr:tracking-[0.04em]'
                  : isForest
                    ? 'font-display text-[#112622] tracking-tight'
                    : isSlate
                      ? 'font-display text-[#1B2B36] tracking-tight'
                      : 'font-display text-zinc-950 tracking-tight'
              }`}
            >
              {localized.name}
            </h1>

            <div className="mt-2 md:mt-3 flex flex-wrap items-baseline gap-3">
              <span
                dir="ltr"
                className={`text-2xl font-semibold tabular-nums ${
                  isCrimson
                    ? 'text-[#261114]'
                    : isForest
                      ? 'text-[#112622]'
                      : isSlate
                        ? 'text-[#1B2B36]'
                        : 'text-zinc-950'
                }`}
              >
                {formatCurrency(item.price)}
              </span>
              {typeof item.originalPrice === 'number' &&
                item.originalPrice > item.price && (
                  <>
                    <span
                      dir="ltr"
                      className={`text-sm line-through tabular-nums ${
                        isCrimson
                          ? 'text-[#8A7976]'
                          : isForest
                            ? 'text-[#6B7F79]'
                            : isSlate
                              ? 'text-[#6B7E8C]'
                              : 'text-zinc-400'
                      }`}
                    >
                      {formatCurrency(item.originalPrice)}
                    </span>
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        isCrimson
                          ? 'text-[#4A1C21]'
                          : isForest
                            ? 'text-[#183630] bg-[#E5C690]/55 px-1.5 py-0.5 rounded'
                            : isSlate
                              ? 'text-[#7D3F18] bg-[#C78A54]/28 px-1.5 py-0.5 rounded'
                              : 'text-amber-800'
                      }`}
                    >
                      {t.promo.discountLabel(
                        computeDiscountPercent(item.price, item.originalPrice)
                      )}
                    </span>
                  </>
                )}
              <span
                className={`text-xs tabular-nums ${
                  isCrimson
                    ? 'text-[#6E5A58]'
                    : isForest
                      ? 'text-[#425B54]'
                      : isSlate
                        ? 'text-[#4D606E]'
                        : 'text-zinc-500'
                }`}
              >
                {item.stock > 0
                  ? t.pdp.availableCount(item.stock)
                  : t.pdp.outOfStock}
              </span>
            </div>
          </div>

          <p
            className={`text-sm md:text-base leading-relaxed ${
              isCrimson
                ? 'text-[#5E4948]'
                : isForest
                  ? 'text-[#324943]'
                  : isSlate
                    ? 'text-[#3B5160]'
                    : 'text-zinc-600'
            }`}
          >
            {localized.description}
          </p>

          <dl
            className={`border-t pt-3 md:pt-4 grid grid-cols-1 gap-2.5 md:gap-3 text-xs md:text-sm ${
              isCrimson
                ? 'border-[#4A1C21]/15'
                : isForest
                  ? 'border-[#183630]/15'
                  : isSlate
                    ? 'border-[#263B4A]/15'
                    : 'border-zinc-200'
            }`}
          >
            <div className="flex justify-between gap-4">
              <dt
                className={
                  isCrimson
                    ? 'text-[#6E5A58]'
                    : isForest
                      ? 'text-[#425B54]'
                      : isSlate
                        ? 'text-[#4D606E]'
                        : 'text-zinc-500'
                }
              >
                {t.pdp.material}
              </dt>
              <dd
                className={`font-medium text-end ${
                  isCrimson
                    ? 'text-[#261114]'
                    : isForest
                      ? 'text-[#112622]'
                      : isSlate
                        ? 'text-[#1B2B36]'
                        : 'text-zinc-900'
                }`}
              >
                {localized.material}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt
                className={
                  isCrimson
                    ? 'text-[#6E5A58]'
                    : isForest
                      ? 'text-[#425B54]'
                      : isSlate
                        ? 'text-[#4D606E]'
                        : 'text-zinc-500'
                }
              >
                {t.pdp.finish}
              </dt>
              <dd
                className={`font-medium text-end ${
                  isCrimson
                    ? 'text-[#261114]'
                    : isForest
                      ? 'text-[#112622]'
                      : isSlate
                        ? 'text-[#1B2B36]'
                        : 'text-zinc-900'
                }`}
              >
                {localized.finish}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt
                className={
                  isCrimson
                    ? 'text-[#6E5A58]'
                    : isForest
                      ? 'text-[#425B54]'
                      : isSlate
                        ? 'text-[#4D606E]'
                        : 'text-zinc-500'
                }
              >
                {t.pdp.dimensions}
              </dt>
              <dd
                className={`font-medium text-end tabular-nums ${
                  isCrimson
                    ? 'text-[#261114]'
                    : isForest
                      ? 'text-[#112622]'
                      : isSlate
                        ? 'text-[#1B2B36]'
                        : 'text-zinc-900'
                }`}
              >
                {localized.dimensions}
              </dd>
            </div>
          </dl>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <motion.button
              type="button"
              disabled={item.stock <= 0}
              onClick={handlePrimaryAdd}
              whileHover={item.stock > 0 ? { y: -1 } : undefined}
              whileTap={item.stock > 0 ? { scale: 0.965 } : undefined}
              animate={
                justAdded
                  ? { scale: [1, 0.965, 1.018, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className={`group relative overflow-hidden flex-1 h-[52px] px-6 text-[13px] font-semibold ltr:tracking-[0.09em] ltr:uppercase flex items-center justify-center gap-3 border select-none transition-all duration-300 cursor-pointer disabled:cursor-not-allowed ${
                isCrimson
                  ? `rounded-lg bg-gradient-to-b from-[#582329] to-[#4A1C21] border-[#6B2B32]/70 text-[#F7F3E9] shadow-[0_8px_22px_-6px_rgba(74,28,33,0.48)] hover:from-[#4A1C21] hover:to-[#361216] hover:shadow-[0_12px_28px_-6px_rgba(74,28,33,0.62)] disabled:from-[#E4DDD0] disabled:to-[#E4DDD0] disabled:border-[#D5CCB9] disabled:text-[#8E7F7B] disabled:shadow-none ${
                      justAdded ? 'ring-2 ring-[#4A1C21]/45 ring-offset-2 ring-offset-[#F4EFE2]' : ''
                    }`
                  : isForest
                    ? `rounded-xl bg-gradient-to-b from-[#1F443C] to-[#183630] border-[#E5C690]/45 text-[#F2EDE3] shadow-[0_8px_22px_-6px_rgba(24,54,48,0.42)] hover:from-[#183630] hover:to-[#102621] hover:shadow-[0_12px_28px_-6px_rgba(24,54,48,0.58)] disabled:from-[#DDD5C6] disabled:to-[#DDD5C6] disabled:border-[#CFC6B4] disabled:text-[#6B7F79] disabled:shadow-none ${
                        justAdded ? 'ring-2 ring-[#183630]/40 ring-offset-2 ring-offset-[#F2EDE3]' : ''
                      }`
                    : isSlate
                      ? `rounded-xl bg-gradient-to-b from-[#2F4758] to-[#263B4A] border-[#C78A54]/55 text-[#FAF7F0] shadow-[0_8px_22px_-6px_rgba(38,59,74,0.42)] hover:from-[#263B4A] hover:to-[#1D2F3C] hover:shadow-[0_12px_28px_-6px_rgba(38,59,74,0.58)] disabled:from-[#DDD4C2] disabled:to-[#DDD4C2] disabled:border-[#CFC4B0] disabled:text-[#6B7E8C] disabled:shadow-none ${
                          justAdded ? 'ring-2 ring-[#985527]/50 ring-offset-2 ring-offset-[#F4EFE4]' : ''
                        }`
                      : `rounded-xl bg-gradient-to-b from-zinc-900 to-zinc-950 border-zinc-800 text-white shadow-[0_8px_22px_-6px_rgba(9,9,11,0.38)] hover:from-zinc-800 hover:to-zinc-950 hover:shadow-[0_12px_28px_-6px_rgba(9,9,11,0.52)] disabled:from-zinc-200 disabled:to-zinc-200 disabled:border-zinc-200 disabled:text-zinc-500 disabled:shadow-none ${
                          justAdded ? 'ring-2 ring-zinc-900/35 ring-offset-2 ring-offset-zinc-50' : ''
                        }`
              }`}
            >
              {clickPulse > 0 && (
                <>
                  <motion.span
                    key={`ripple-${clickPulse}`}
                    aria-hidden="true"
                    initial={{ scale: 0.25, opacity: 0.55 }}
                    animate={{ scale: 2.6, opacity: 0 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className={`pointer-events-none absolute inset-0 m-auto h-24 w-24 rounded-full ${
                      isCrimson
                        ? 'bg-[#F7F3E9]/35'
                        : isForest
                          ? 'bg-[#E5C690]/40'
                          : isSlate
                            ? 'bg-[#C78A54]/42'
                            : 'bg-white/25'
                    }`}
                  />
                  <motion.span
                    key={`sheen-${clickPulse}`}
                    aria-hidden="true"
                    initial={{ x: '-120%', opacity: 0.9 }}
                    animate={{ x: '220%', opacity: 0 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  />
                </>
              )}

              <span
                aria-hidden="true"
                className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-200 ${
                  justAdded
                    ? isCrimson
                      ? 'bg-[#F7F3E9] text-[#4A1C21] shadow-[0_0_0_3px_rgba(247,243,233,0.28)]'
                      : isForest
                        ? 'bg-[#E5C690] text-[#183630] shadow-[0_0_0_3px_rgba(229,198,144,0.35)]'
                        : isSlate
                          ? 'bg-[#985527] text-[#FAF7F0] shadow-[0_0_0_3px_rgba(199,138,84,0.38)]'
                          : 'bg-white text-zinc-950 shadow-[0_0_0_3px_rgba(255,255,255,0.28)]'
                    : isCrimson
                      ? 'bg-[#F7F3E9]/14 text-[#F7F3E9] group-hover:bg-[#F7F3E9]/22'
                      : isForest
                        ? 'bg-[#E5C690]/18 text-[#E5C690] group-hover:bg-[#E5C690]/28'
                        : isSlate
                          ? 'bg-[#C78A54]/22 text-[#E8BE8F] group-hover:bg-[#C78A54]/34'
                          : 'bg-white/14 text-white group-hover:bg-white/22'
                }`}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {justAdded ? (
                    <motion.span
                      key="check"
                      initial={{ scale: 0.4, rotate: -25, opacity: 0 }}
                      animate={{ scale: 1, rotate: 0, opacity: 1 }}
                      exit={{ scale: 0.4, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 560, damping: 24 }}
                      className="flex items-center justify-center"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.6]" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="bag"
                      initial={{ scale: 0.65, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      transition={{ duration: 0.14 }}
                      className="flex items-center justify-center"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>

              <motion.span
                key={`label-${clickPulse}`}
                initial={clickPulse > 0 ? { y: 3, opacity: 0.7 } : false}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10"
              >
                {item.stock > 0 ? t.card.addToBag : t.card.soldOut}
              </motion.span>
            </motion.button>

            {onOpenBag && cartCount > 0 && (
              <button
                type="button"
                onClick={onOpenBag}
                className={`h-[52px] px-5 border text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isCrimson
                    ? 'rounded-lg bg-[#FBF9F3] border-[#4A1C21]/25 text-[#4A1C21] hover:bg-[#EFEAD8]'
                    : isForest
                      ? 'rounded-xl bg-[#FAF8F4] border-[#183630]/25 text-[#183630] hover:bg-[#E3DAC9]/70'
                      : isSlate
                        ? 'rounded-xl bg-[#FAF7F0] border-[#263B4A]/25 text-[#263B4A] hover:bg-[#EAE1D0]/70 hover:border-[#985527]'
                        : 'rounded-xl bg-white border-zinc-200 text-zinc-900 hover:bg-zinc-50'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{t.nav.bag}</span>
                <span dir="ltr" className="tabular-nums">
                  ({cartCount})
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
