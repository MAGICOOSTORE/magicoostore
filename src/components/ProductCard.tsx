import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { AccessoryItem } from '../types/store';
import {
  isImgbbPageUrl,
  PRODUCT_IMAGE_PLACEHOLDER,
  warnImageLoadFailure,
} from '../utils/catalogApi';
import { getTranslations, localizeItem, type Language } from '../utils/i18n';
import {
  computeDiscountPercent,
  formatCurrency,
  formatSubCategoryLabel,
  nextCardIndex,
} from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  item: AccessoryItem;
  lang: Language;
  variant?: 'default' | 'crimson' | 'forest' | 'slate';
  galleryOnly?: boolean;
  onInspect: (item: AccessoryItem) => void;
  onAddToBag: (item: AccessoryItem) => void;
}

export function ProductCard({
  item,
  lang,
  variant = 'default',
  galleryOnly = false,
  onInspect,
  onAddToBag,
}: ProductCardProps) {
  const t = getTranslations(lang);
  const localized = localizeItem(item, lang);
  const isCrimson = variant === 'crimson';
  const isForest = variant === 'forest';
  const isSlate = variant === 'slate';
  const discountPct = computeDiscountPercent(item.price, item.originalPrice);

  const gallery =
    item.galleryImages && item.galleryImages.length > 0
      ? item.galleryImages
      : item.imageUrl
        ? [item.imageUrl]
        : [];
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  useEffect(() => {
    setActiveImgIdx(0);
  }, [item.id]);

  const activeImage = gallery[activeImgIdx] ?? item.imageUrl;
  const visualItem =
    activeImage && activeImage !== localized.imageUrl
      ? { ...localized, imageUrl: activeImage }
      : localized;
  const hasGallery = gallery.length > 1;

  return (
    <article
      className={`group overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 ${
        isCrimson
          ? 'bg-[#FBF9F3] rounded-lg border border-[#4A1C21]/16 hover:border-[#4A1C21]/45 hover:shadow-lg hover:shadow-[#4A1C21]/10'
          : isForest
            ? 'bg-[#FAF8F4] rounded-2xl border border-[#183630]/16 hover:border-[#183630]/45 hover:shadow-lg hover:shadow-[#183630]/10'
            : isSlate
              ? 'bg-[#FAF7F0] rounded-2xl border border-[#263B4A]/16 hover:border-[#985527]/50 hover:shadow-lg hover:shadow-[#263B4A]/10'
              : 'bg-white rounded-2xl border border-zinc-200/80 hover:shadow-md'
      }`}
    >
      <div className="relative">
        <button
          type="button"
          onClick={() => onInspect(item)}
          aria-label={t.card.inspectAria(localized.name)}
          className={`block w-full text-start focus-visible:outline-2 focus-visible:outline-inset cursor-pointer ${
            isCrimson
              ? 'focus-visible:outline-[#4A1C21]'
              : isForest
                ? 'focus-visible:outline-[#183630]'
                : isSlate
                  ? 'focus-visible:outline-[#263B4A]'
                  : 'focus-visible:outline-blue-700'
          }`}
        >
          <div
            className={`w-full overflow-hidden transition-transform duration-300 ${
              galleryOnly ? 'group-hover:scale-[1.03] ' : ''
            }${
              hasGallery || item.division === 'pochettes' || item.category === 'Eyewear'
                ? 'aspect-square'
                : 'aspect-[4/3]'
            } ${
              isCrimson
                ? 'bg-[#EFEAD8]'
                : isForest
                  ? 'bg-[#EAE2D3]'
                  : isSlate
                    ? 'bg-[#EAE1D0]'
                    : 'bg-zinc-50'
            }`}
          >
            <ProductVisual
              item={visualItem}
              fit="contain"
              fallbackLabel={t.card.specimenFallback}
            />
          </div>
        </button>

        {hasGallery && (
          <>
            <button
              type="button"
              onClick={() =>
                setActiveImgIdx((prev) => nextCardIndex(prev, gallery.length, 'prev'))
              }
              aria-label={t.card.prevAria}
              className={`absolute start-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full shadow-sm border flex items-center justify-center transition-colors cursor-pointer ${
                isSlate
                  ? 'bg-[#FAF7F0]/95 text-[#263B4A] border-[#263B4A]/20 hover:bg-[#263B4A] hover:text-[#F4EFE4]'
                  : 'bg-white/90 text-zinc-900 border-zinc-200/80 hover:bg-white'
              }`}
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveImgIdx((prev) => nextCardIndex(prev, gallery.length, 'next'))
              }
              aria-label={t.card.nextAria}
              className={`absolute end-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full shadow-sm border flex items-center justify-center transition-colors cursor-pointer ${
                isSlate
                  ? 'bg-[#FAF7F0]/95 text-[#263B4A] border-[#263B4A]/20 hover:bg-[#263B4A] hover:text-[#F4EFE4]'
                  : 'bg-white/90 text-zinc-900 border-zinc-200/80 hover:bg-white'
              }`}
            >
              <ChevronRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </button>
            <span
              dir="ltr"
              className={`pointer-events-none absolute bottom-2 end-2 px-2 py-0.5 rounded-full text-[10px] font-medium tabular-nums ${
                isSlate
                  ? 'bg-[#263B4A]/85 text-[#E8BE8F] ring-1 ring-[#C78A54]/40'
                  : 'bg-zinc-950/75 text-white'
              }`}
            >
              {activeImgIdx + 1}/{gallery.length}
            </span>
          </>
        )}
      </div>

      {hasGallery && (
        <div
          role="group"
          aria-label={t.card.photoGalleryAria}
          className={`px-3.5 md:px-4 pt-2.5 grid gap-2 ${
            gallery.length <= 4 ? 'grid-cols-4' : 'grid-cols-6'
          }`}
        >
          {gallery.map((src, idx) => {
            const active = idx === activeImgIdx;
            return (
              <button
                key={src}
                type="button"
                onClick={() => setActiveImgIdx(idx)}
                aria-pressed={active}
                aria-label={t.card.selectPhotoAria(idx + 1, gallery.length)}
                className={`aspect-square rounded-xl overflow-hidden border transition-all cursor-pointer ${
                  isSlate ? 'bg-[#EAE1D0]' : 'bg-zinc-50'
                } ${
                  active
                    ? isSlate
                      ? 'border-[#263B4A] ring-2 ring-[#263B4A]'
                      : 'border-zinc-950 ring-2 ring-zinc-950'
                    : isSlate
                      ? 'border-[#263B4A]/20 opacity-80 hover:opacity-100 hover:border-[#985527]/55'
                      : 'border-zinc-200/80 opacity-75 hover:opacity-100'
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

      {!galleryOnly && (
        <>
          <button
            type="button"
            onClick={() => onInspect(item)}
            aria-label={t.card.inspectAria(localized.name)}
            className={`w-full text-start focus-visible:outline-2 focus-visible:outline-inset cursor-pointer ${
              isCrimson
                ? 'focus-visible:outline-[#4A1C21]'
                : isForest
                  ? 'focus-visible:outline-[#183630]'
                  : isSlate
                    ? 'focus-visible:outline-[#263B4A]'
                    : 'focus-visible:outline-blue-700'
            }`}
          >
            <div className="px-3.5 md:px-4 pt-3 pb-1.5 flex flex-col gap-1">
              <div
                className={`flex items-center gap-1.5 text-xs truncate ${
                  isCrimson
                    ? 'text-[#6E5A58]'
                    : isForest
                      ? 'text-[#425B54]'
                      : isSlate
                        ? 'text-[#4D606E]'
                        : 'text-zinc-500'
                }`}
              >
                <span>{localized.category}</span>
                {item.subCategory && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{formatSubCategoryLabel(item.subCategory)}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                {discountPct > 0 ? (
                  <span
                    className={`font-semibold tabular-nums ${
                      isCrimson
                        ? 'text-[#6B2B32]'
                        : isForest
                          ? 'text-[#183630] bg-[#E5C690]/55 px-1.5 py-0.5 rounded'
                          : isSlate
                            ? 'text-[#7D3F18] bg-[#C78A54]/28 px-1.5 py-0.5 rounded'
                            : 'text-amber-800'
                    }`}
                  >
                    {t.promo.discountLabel(discountPct)}
                  </span>
                ) : (
                  <span className={isSlate ? 'text-[#8C4B20] font-medium' : undefined}>
                    {localized.editionLabel}
                  </span>
                )}
              </div>
              <h3
                className={`text-sm md:text-base font-semibold leading-snug line-clamp-2 min-h-[2.5rem] ${
                  isCrimson
                    ? 'font-women-display text-[#261114] ltr:tracking-[0.02em]'
                    : isForest
                      ? 'text-[#112622] tracking-tight'
                      : isSlate
                        ? 'text-[#1B2B36] tracking-tight'
                        : 'text-zinc-950 tracking-tight'
                }`}
              >
                {localized.name}
              </h3>
            </div>
          </button>

          <div className="mt-auto px-3 md:px-4 pb-3 md:pb-4 pt-1 flex items-center justify-between gap-1.5 md:gap-2">
            <div dir="ltr" className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0 min-w-0">
              <span
                className={`text-[13px] sm:text-[15px] font-semibold tabular-nums whitespace-nowrap ${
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
                  <span
                    className={`text-[11px] line-through tabular-nums whitespace-nowrap ${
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
                )}
            </div>
            <button
              type="button"
              disabled={item.stock <= 0}
              onClick={() => onAddToBag(item)}
              aria-label={t.card.addAria(localized.name)}
              className={`min-h-[32px] md:min-h-[30px] px-2 sm:px-2.5 py-1 text-[11px] font-medium flex items-center gap-1 active:scale-[0.97] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isCrimson
                  ? 'rounded-md bg-[#4A1C21] text-[#F7F3E9] hover:bg-[#361216] disabled:bg-[#E4DDD0] disabled:text-[#8E7F7B]'
                  : isForest
                    ? 'rounded-lg bg-[#183630] text-[#F2EDE3] border border-[#E5C690]/30 hover:bg-[#102621] disabled:bg-[#DDD5C6] disabled:text-[#6B7F79]'
                    : isSlate
                      ? 'rounded-lg bg-[#263B4A] text-[#F4EFE4] border border-[#C78A54]/45 hover:bg-[#1D2F3C] disabled:bg-[#DDD4C2] disabled:text-[#6B7E8C]'
                      : 'rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-500'
              }`}
            >
              <Plus className="w-3 h-3" />
              <span>{item.stock > 0 ? t.card.addShort : t.card.outShort}</span>
            </button>
          </div>
        </>
      )}
    </article>
  );
}
