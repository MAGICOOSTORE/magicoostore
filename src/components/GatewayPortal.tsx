import { ArrowUpRight } from 'lucide-react';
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
  onChangeLanguage: (lang: Language) => void;
  onSelectDivision: (division: StoreCollection) => void;
  onInspectItem: (item: AccessoryItem) => void;
  onAddToBag: (item: AccessoryItem) => void;
}

const FALLBACK_GATEWAY_PROMOS: AccessoryItem[] = [
  {
    id: 'women-pearl-01',
    sku: 'SRA-WM-201',
    division: 'women',
    databaseSource: 'women_articles_single',
    name: 'Baroque Pearl Vermeil Hoops',
    category: 'Jewelry',
    price: 1850,
    originalPrice: 2300,
    material: '18k Gold Vermeil & Freshwater Pearl',
    finish: 'Brushed Warm Gold',
    stock: 3,
    editionLabel: 'Single Article',
    dimensions: '28mm drop · Detachable pearl',
    description:
      'Hand-sculpted organic hoops paired with natural luminous baroque freshwater pearls on secure hinge-post clasps.',
    imageUrl: '/src/assets/images/women_pearl_earrings_1796593053888.jpg',
  },
  {
    id: 'men-chrono-01',
    sku: 'SRA-MN-101',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Obsidian Chronograph 40mm',
    category: 'Timepieces',
    price: 3400,
    originalPrice: 4200,
    material: 'Bead-blasted 316L Stainless Steel',
    finish: 'Matte Obsidian PVD',
    stock: 4,
    editionLabel: 'Single Piece',
    dimensions: '40mm diameter · 9.4mm profile · 20mm strap',
    description:
      'Architectural matte black dial with recessed sub-registers, sapphire crystal, and vegetable-tanned Italian calfskin strap.',
    imageUrl: '/src/assets/images/men_chronograph_watch_1796593052779.jpg',
  },
  {
    id: 'women-pouch-07',
    sku: 'SRA-WM-207',
    division: 'women',
    databaseSource: 'women_articles_single',
    name: 'Ivory Calfskin Phone Pouch',
    category: 'Phone Pouches',
    price: 1950,
    originalPrice: 2400,
    material: 'Supple Grained Calfskin & Satin Brass',
    finish: 'Chalk Ivory / Satin Gold',
    stock: 5,
    editionLabel: 'Single Article',
    dimensions: '180mm × 108mm × 26mm · Detachable strap',
    description:
      'Sculpted vertical phone pouch in luminous pebble leather with custom geometric turn-lock clasp, suede lining, and slender shoulder strap.',
    imageUrl: '/src/assets/images/women_phone_pouch_1796604504069.jpg',
  },
  {
    id: 'men-pouch-07',
    sku: 'SRA-MN-107',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Matte Calfskin Phone Pouch',
    category: 'Phone Pouches',
    price: 1750,
    originalPrice: 2150,
    material: 'Full-Grain Pebble Calfskin & Gunmetal Steel',
    finish: 'Matte Obsidian / Brushed Clasp',
    stock: 5,
    editionLabel: 'Single Piece',
    dimensions: '185mm × 110mm × 28mm · Adjustable strap',
    description:
      'Vertical crossbody phone pouch tailored in grained calfskin with soft microfiber interior, rear card slot, and quick-release gunmetal clasp.',
    imageUrl: '/src/assets/images/men_phone_pouch_1796604502332.jpg',
  },
];

export function GatewayPortal({
  overview,
  lang,
  onChangeLanguage,
  onSelectDivision,
  onInspectItem,
  onAddToBag,
}: GatewayPortalProps) {
  const t = getTranslations(lang);

  const menCount = overview?.men.itemCount ?? 8;
  const womenCount = overview?.women.itemCount ?? 8;
  const pochettesCount = overview?.pochettes?.itemCount ?? 0;
  const promoItems =
    overview?.promoItems && overview.promoItems.length > 0
      ? overview.promoItems
      : FALLBACK_GATEWAY_PROMOS;

  const rawMenCats = overview?.men.categories ?? ['Timepieces', 'Eyewear', 'Wristwear'];
  const rawWomenCats = overview?.women.categories ?? ['Jewelry', 'Leather Goods', 'Silk'];

  const menCategories = rawMenCats
    .slice(0, 3)
    .map((c) => translateCategory(c, lang))
    .join(' · ');
  const womenCategories = rawWomenCats
    .slice(0, 3)
    .map((c) => translateCategory(c, lang))
    .join(' · ');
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
            className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold text-zinc-950 tracking-tight leading-[1.08] text-balance"
          >
            {t.gateway.heading}
          </h1>
          <p className="text-sm text-zinc-600 max-w-md">{t.gateway.subtitle}</p>
        </div>
      </div>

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
              '/src/assets/images/gateway_men_accessories_1796593053207.jpg'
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
              '/src/assets/images/gateway_women_articles_1796593052986.jpg'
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
            <div className="flex items-center gap-2 text-xs text-[#EFEAD8] font-medium">
              <span className="truncate">{womenCategories}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums shrink-0">
                {t.gateway.womenCountLabel(womenCount)}
              </span>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="font-women-display text-2xl sm:text-3xl lg:text-2xl xl:text-[25px] font-semibold text-[#FBF9F3] ltr:tracking-[0.04em] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5">
                  {t.gateway.womenTitle}
                </h2>
                <p className="text-xs sm:text-sm text-[#EFEAD8] mt-1">
                  {t.gateway.womenSubtitle}
                </p>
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
              '/src/assets/images/gateway_mobile_pochettes_1796771549824.jpg'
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
    </section>
  );
}
