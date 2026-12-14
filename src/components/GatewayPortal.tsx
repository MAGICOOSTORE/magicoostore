import { AlertCircle, ArrowUpRight, Loader2, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';
import type { AccessoryItem, StoreCollection, StoreOverview } from '../types/store';
import {
  getTranslations,
  translateCategory,
  type Language,
} from '../utils/i18n';
import { LanguageSwitcher } from './LanguageSwitcher';
import { PromoZone } from './PromoZone';

interface GatewayPortalProps {
  overview: StoreOverview | null;
  lang: Language;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onChangeLanguage: (lang: Language) => void;
  onSelectDivision: (division: StoreCollection) => void;
  onInspectItem: (item: AccessoryItem) => void;
  onAddToBag: (item: AccessoryItem) => void;
}

const FALLBACK_GATEWAY_PROMOS: AccessoryItem[] = [];

export function GatewayPortal({
  overview,
  lang,
  loading = false,
  error = null,
  onRetry,
  onChangeLanguage,
  onSelectDivision,
  onInspectItem,
  onAddToBag,
}: GatewayPortalProps) {
  const t = getTranslations(lang);

  const menCount = overview?.men.itemCount ?? 0;
  const womenCount = overview?.women.itemCount ?? 0;
  const pochettesCount = overview?.pochettes?.itemCount ?? 0;
  const promoItems =
    overview?.promoItems && overview.promoItems.length > 0
      ? overview.promoItems
      : FALLBACK_GATEWAY_PROMOS;

  const rawMenCats = overview?.men.categories ?? [];

  const menCategories =
    rawMenCats.length > 0
      ? rawMenCats
          .slice(0, 3)
          .map((c) => translateCategory(c, lang))
          .join(' · ')
      : t.nav.menShort;
  const pochettesCategories = t.pochettes.unisex;

  return (
    <section
      aria-labelledby="gateway-heading"
      className="max-w-6xl mx-auto px-4 md:px-8 pt-3.5 pb-20 md:py-9"
    >
      {/* Editorial Header + Language Switcher */}
      <div className="mb-4 md:mb-6 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-zinc-500 tracking-wide">
            {t.gateway.kicker}
          </p>
          <LanguageSwitcher lang={lang} onChange={onChangeLanguage} />
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
          <h1
            id="gateway-heading"
            className="font-women-display text-2xl sm:text-3xl md:text-[38px] lg:text-[42px] font-semibold text-zinc-950 ltr:tracking-[0.08em] ltr:uppercase leading-[1.12] text-balance"
          >
            {t.gateway.heading}
          </h1>
          <p className="text-sm text-zinc-600 max-w-md">{t.gateway.subtitle}</p>
        </div>
      </div>

      {loading ? (
        <div aria-busy="true" role="status" className="space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600">
            <Loader2 className="w-4 h-4 animate-spin text-zinc-800" aria-hidden="true" />
            <span>
              {lang === 'fr'
                ? 'Chargement de la collection...'
                : lang === 'ar'
                  ? 'جاري تحميل المجموعة...'
                  : 'Loading atelier collection...'}
            </span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 md:gap-5 items-stretch">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="rounded-3xl bg-zinc-200/75 border border-zinc-200 min-h-[240px] sm:min-h-[290px] lg:min-h-[460px] p-5 md:p-6 flex flex-col justify-end animate-pulse"
              >
                <div className="space-y-2.5">
                  <div className="h-3 w-28 rounded bg-zinc-300/80" />
                  <div className="h-7 w-48 rounded bg-zinc-300/90" />
                  <div className="h-4 w-56 rounded bg-zinc-300/70" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-3xl bg-white border border-zinc-200 p-8 md:p-10 text-center max-w-lg mx-auto my-6 shadow-xs space-y-3"
        >
          <div className="w-11 h-11 rounded-2xl bg-red-50 text-red-700 flex items-center justify-center mx-auto">
            <AlertCircle className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-base font-semibold text-zinc-950">{t.store.loadError}</p>
          <p className="text-xs text-zinc-500">{error}</p>
          {onRetry && (
            <div className="pt-2">
              <button
                type="button"
                onClick={onRetry}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-zinc-950 text-white text-xs font-medium inline-flex items-center gap-2 hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.store.retry}</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Head-of-Section Promotional Articles Zone */}
          <PromoZone
            items={promoItems}
            lang={lang}
            variant="light"
            onInspectItem={onInspectItem}
            onAddToBag={onAddToBag}
          />

          {/* Triple Interactive Category Portal Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 md:gap-5 items-stretch">
        {/* 1. MEN PORTAL CARD */}
        <motion.button
          type="button"
          onClick={() => onSelectDivision('men')}
          initial={{ opacity: 0, y: 18, scale: 0.975 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.55, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
          aria-label={t.gateway.menPortalAria(menCount)}
          className="group relative w-full text-start rounded-3xl overflow-hidden bg-[#183630] ring-1 ring-[#183630]/45 hover:ring-[#E5C690]/80 min-h-[240px] sm:min-h-[290px] lg:min-h-[460px] flex flex-col justify-end focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#183630] cursor-pointer shadow-sm hover:shadow-2xl hover:shadow-[#183630]/30 transition-all duration-500"
        >
          <motion.img
            src={
              overview?.men.heroImage ||
              'images/gateway_men_accessories_1796593053207.jpg'
            }
            alt={t.gateway.menImageAlt}
            referrerPolicy="no-referrer"
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0D211D]/92 via-[#183630]/42 to-[#183630]/12 transition-opacity duration-500 group-hover:opacity-90"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] bg-gradient-to-r from-transparent via-[#E5C690]/22 to-transparent"
          />

          <div className="relative z-10 p-5 md:p-6 flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-xs text-[#E3DAC9] font-medium">
              <span className="truncate">{menCategories}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums shrink-0">
                {t.gateway.menCountLabel(menCount)}
              </span>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl lg:text-2xl xl:text-[26px] font-semibold text-[#FAF8F4] tracking-tight transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5">
                  {t.gateway.menTitle}
                </h2>
                <p className="text-xs sm:text-sm text-[#E3DAC9] mt-1">
                  {t.gateway.menSubtitle}
                </p>
              </div>
              <span className="shrink-0 w-10 h-10 rounded-2xl bg-[#E3DAC9] text-[#183630] flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:bg-[#E5C690]">
                <ArrowUpRight className="w-5 h-5 rtl:-rotate-90" />
              </span>
            </div>
          </div>
        </motion.button>

        {/* 2. WOMEN PORTAL CARD */}
        <motion.button
          type="button"
          onClick={() => onSelectDivision('women')}
          initial={{ opacity: 0, y: 18, scale: 0.975 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          aria-label={t.gateway.womenPortalAria(womenCount)}
          className="group relative w-full text-start rounded-3xl overflow-hidden bg-[#4A1C21] ring-1 ring-[#4A1C21]/40 hover:ring-[#4A1C21]/80 min-h-[240px] sm:min-h-[290px] lg:min-h-[460px] flex flex-col justify-end focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A1C21] cursor-pointer shadow-sm hover:shadow-2xl hover:shadow-[#4A1C21]/25 transition-all duration-500"
        >
          <motion.img
            src={
              overview?.women.heroImage ||
              'images/gateway_women_articles_1796593052986.jpg'
            }
            alt={t.gateway.womenImageAlt}
            referrerPolicy="no-referrer"
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.85, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#361216]/92 via-[#4A1C21]/40 to-[#4A1C21]/10 transition-opacity duration-500 group-hover:opacity-90"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] bg-gradient-to-r from-transparent via-[#F7F3E9]/20 to-transparent"
          />

          <div className="relative z-10 p-5 md:p-6 flex flex-col gap-2.5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="font-women-display text-2xl sm:text-3xl lg:text-2xl xl:text-[25px] font-semibold text-[#FBF9F3] ltr:tracking-[0.04em] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5">
                  {t.gateway.womenTitle}
                </h2>
              </div>
              <span className="shrink-0 w-10 h-10 rounded-2xl bg-[#FBF9F3] text-[#4A1C21] flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:bg-[#4A1C21] group-hover:text-[#FBF9F3]">
                <ArrowUpRight className="w-5 h-5 rtl:-rotate-90" />
              </span>
            </div>
          </div>
        </motion.button>

        {/* 3. MOBILE POCHETTES PORTAL CARD */}
        <motion.button
          type="button"
          onClick={() => onSelectDivision('pochettes')}
          initial={{ opacity: 0, y: 18, scale: 0.975 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          aria-label={t.gateway.pochettesPortalAria(pochettesCount)}
          className="group relative w-full text-start rounded-3xl overflow-hidden bg-[#263B4A] ring-1 ring-[#263B4A]/45 hover:ring-[#C78A54]/80 min-h-[240px] sm:min-h-[290px] lg:min-h-[460px] flex flex-col justify-end focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#263B4A] cursor-pointer shadow-sm hover:shadow-2xl hover:shadow-[#263B4A]/30 transition-all duration-500"
        >
          <motion.img
            src={
              overview?.pochettes?.heroImage ||
              'images/gateway_mobile_pochettes_1796771549824.jpg'
            }
            alt={t.gateway.pochettesImageAlt}
            referrerPolicy="no-referrer"
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#172631]/92 via-[#263B4A]/42 to-[#263B4A]/12 transition-opacity duration-500 group-hover:opacity-90"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] bg-gradient-to-r from-transparent via-[#C78A54]/24 to-transparent"
          />

          <div className="relative z-10 p-5 md:p-6 flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-xs text-[#EAE1D0] font-medium">
              <span className="truncate">{pochettesCategories}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums shrink-0">
                {t.gateway.pochettesCountLabel(pochettesCount)}
              </span>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl lg:text-2xl xl:text-[26px] font-semibold text-[#FAF7F0] tracking-tight transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5">
                  {t.gateway.pochettesTitle}
                </h2>
                <p className="text-xs sm:text-sm text-[#EAE1D0] mt-1">
                  {t.gateway.pochettesSubtitle}
                </p>
              </div>
              <span className="shrink-0 w-10 h-10 rounded-2xl bg-[#EAE1D0] text-[#263B4A] flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:bg-[#985527] group-hover:text-[#FAF7F0]">
                <ArrowUpRight className="w-5 h-5 rtl:-rotate-90" />
              </span>
            </div>
          </div>
        </motion.button>
          </div>
        </>
      )}
    </section>
  );
}
