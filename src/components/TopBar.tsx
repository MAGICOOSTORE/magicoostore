import { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Bell,
  Check,
  Globe,
  Menu,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Tag,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { AccessoryItem, StoreCollection } from '../types/store';
import {
  getDirection,
  getTranslations,
  localizeItem,
  LANGUAGE_OPTIONS,
  type Language,
} from '../utils/i18n';
import {
  isImgbbPageUrl,
  PRODUCT_IMAGE_PLACEHOLDER,
  warnImageLoadFailure,
} from '../utils/catalogApi';
import { formatCurrency, formatSubCategoryLabel } from '../utils/storeLogic';

interface TopBarProps {
  activeView: 'gateway' | StoreCollection | 'bag';
  cartCount: number;
  lang: Language;
  theme?: 'neutral' | 'men' | 'women' | 'pochettes';
  isWomenTheme?: boolean;
  showBack?: boolean;
  onBack?: () => void;
  onNavigate: (view: 'gateway' | StoreCollection) => void;
  onOpenBag: () => void;
  notificationCount?: number;
  onOpenNotifications?: () => void;
  onChangeLanguage?: (lang: Language) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
  categories?: string[];
  selectedSubCategory?: string;
  onSelectSubCategory?: (subCategory: string) => void;
  subCategories?: string[];
  onInspectItem?: (item: AccessoryItem) => void;
  liveSearchItems?: AccessoryItem[];
  promoOnly?: boolean;
  onTogglePromoOnly?: () => void;
  menCount?: number;
  womenCount?: number;
  pochettesCount?: number;
}

export function TopBar({
  activeView,
  cartCount,
  lang,
  theme,
  isWomenTheme = false,
  showBack = false,
  onBack,
  onNavigate,
  onOpenBag,
  notificationCount = 0,
  onOpenNotifications,
  onChangeLanguage,
  searchQuery = '',
  onSearchChange,
  selectedCategory = 'All',
  onSelectCategory,
  categories = [],
  selectedSubCategory = 'All',
  onSelectSubCategory,
  subCategories = [],
  onInspectItem,
  liveSearchItems = [],
  promoOnly = false,
  onTogglePromoOnly,
  menCount = 0,
  womenCount = 0,
  pochettesCount = 0,
}: TopBarProps) {
  const isWomen = theme === 'women' || (!theme && isWomenTheme);
  const isMen = theme === 'men';
  const isPochettes = theme === 'pochettes';
  const t = getTranslations(lang);
  const dir = getDirection(lang);

  const [menuDrawerOpen, setMenuDrawerOpen] = useState(false);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  // Search matching results
  const matchingLiveItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !liveSearchItems.length) return [];
    return liveSearchItems
      .filter((item) => {
        const localized = localizeItem(item, lang);
        const text = [
          item.name,
          item.category,
          item.subCategory ?? '',
          item.sku,
          item.material,
          localized.name,
          localized.category,
          localized.material,
        ]
          .join(' ')
          .toLowerCase();
        return text.includes(q);
      })
      .slice(0, 5);
  }, [searchQuery, liveSearchItems, lang]);

  const filterCategories = categories.length > 0 ? categories : ['All'];

  const handleSelectSearchItem = (item: AccessoryItem) => {
    setSearchFocused(false);
    onSearchChange?.('');
    if (onInspectItem) {
      onInspectItem(item);
    }
  };

  const searchPlaceholderText =
    lang === 'fr'
      ? 'Rechercher accessoires, bijoux & montres...'
      : lang === 'ar'
      ? 'البحث عن الإكسسوارات والمجوهرات والمزيد...'
      : 'Search accessories, jewelry & more...';

  return (
    <header
      className={`sticky top-0 z-30 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isWomen
          ? 'bg-[#F8F4EA]/95 border-b border-[#4A1C21]/15 text-[#261114]'
          : isMen
          ? 'bg-[#F6F2EA]/95 border-b border-[#183630]/15 text-[#112622]'
          : isPochettes
          ? 'bg-[#F8F4EB]/95 border-b border-[#263B4A]/15 text-[#1B2B36]'
          : 'bg-[#FAF7F2]/95 border-b border-[#EBE4D8]/90 text-zinc-900'
      } backdrop-blur-md`}
    >
      <div className="max-w-6xl mx-auto px-4 md:px-8 pt-2.5 pb-2.5">
        {/* ROW 1: Mobile Cafe Layout (Menu | Centered Logo | Bell & Cart) */}
        <div className="h-11 md:h-12 relative flex items-center justify-between">
          {/* Left Slot: Hamburger Menu or Back Button */}
          <div className="flex items-center gap-2 z-10">
            {showBack ? (
              <button
                type="button"
                onClick={() => (onBack ? onBack() : onNavigate('gateway'))}
                aria-label={t.nav.backToCollections}
                className={`min-h-[44px] min-w-[44px] -ms-2 flex items-center justify-center transition-colors cursor-pointer rounded-full ${
                  isWomen
                    ? 'text-[#4A1C21] hover:text-[#261114] hover:bg-[#4A1C21]/8'
                    : isMen
                    ? 'text-[#183630] hover:text-[#102621] hover:bg-[#183630]/8'
                    : isPochettes
                    ? 'text-[#263B4A] hover:text-[#1B2B36] hover:bg-[#263B4A]/8'
                    : 'text-zinc-800 hover:text-zinc-950 hover:bg-black/5'
                }`}
              >
                <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMenuDrawerOpen(true)}
                aria-label="Open navigation menu"
                className={`min-h-[44px] min-w-[44px] -ms-2 flex items-center justify-center transition-colors cursor-pointer rounded-full ${
                  isWomen
                    ? 'text-[#4A1C21] hover:text-[#261114] hover:bg-[#4A1C21]/8'
                    : isMen
                    ? 'text-[#183630] hover:text-[#102621] hover:bg-[#183630]/8'
                    : isPochettes
                    ? 'text-[#263B4A] hover:text-[#1B2B36] hover:bg-[#263B4A]/8'
                    : 'text-zinc-800 hover:text-zinc-950 hover:bg-black/5'
                }`}
              >
                <Menu className="w-6 h-6 stroke-[1.8]" />
              </button>
            )}

            {/* Desktop Navigation Links (Large Screens) */}
            <nav
              aria-label={t.nav.primaryAria}
              className={`hidden lg:flex items-center gap-4 text-xs font-semibold uppercase tracking-wider ms-2 whitespace-nowrap ${
                isWomen
                  ? 'text-[#6E5A58]'
                  : isMen
                  ? 'text-[#425B54]'
                  : isPochettes
                  ? 'text-[#4D606E]'
                  : 'text-zinc-600'
              }`}
            >
              <button
                type="button"
                onClick={() => onNavigate('gateway')}
                className={`py-1 transition-colors cursor-pointer ${
                  activeView === 'gateway'
                    ? isWomen
                      ? 'text-[#4A1C21] font-bold border-b-2 border-[#4A1C21]'
                      : isMen
                      ? 'text-[#183630] font-bold border-b-2 border-[#183630]'
                      : isPochettes
                      ? 'text-[#263B4A] font-bold border-b-2 border-[#263B4A]'
                      : 'text-zinc-950 font-bold border-b-2 border-zinc-950'
                    : isWomen
                    ? 'hover:text-[#4A1C21]'
                    : isMen
                    ? 'hover:text-[#183630]'
                    : isPochettes
                    ? 'hover:text-[#985527]'
                    : 'hover:text-zinc-950'
                }`}
              >
                {t.nav.collections}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('men')}
                aria-label={t.nav.menAccessories}
                className={`py-1 transition-colors cursor-pointer ${
                  activeView === 'men'
                    ? isWomen
                      ? 'text-[#4A1C21] font-bold border-b-2 border-[#4A1C21]'
                      : isMen
                      ? 'text-[#183630] font-bold border-b-2 border-[#183630]'
                      : isPochettes
                      ? 'text-[#263B4A] font-bold border-b-2 border-[#263B4A]'
                      : 'text-zinc-950 font-bold border-b-2 border-zinc-950'
                    : isWomen
                    ? 'hover:text-[#4A1C21]'
                    : isMen
                    ? 'hover:text-[#183630]'
                    : isPochettes
                    ? 'hover:text-[#985527]'
                    : 'hover:text-zinc-950'
                }`}
              >
                {t.nav.menShort}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('women')}
                aria-label={t.nav.womenArticles}
                className={`py-1 transition-colors cursor-pointer ${
                  activeView === 'women'
                    ? isWomen
                      ? 'text-[#4A1C21] font-bold border-b-2 border-[#4A1C21]'
                      : isMen
                      ? 'text-[#183630] font-bold border-b-2 border-[#183630]'
                      : isPochettes
                      ? 'text-[#263B4A] font-bold border-b-2 border-[#263B4A]'
                      : 'text-zinc-950 font-bold border-b-2 border-zinc-950'
                    : isWomen
                    ? 'hover:text-[#4A1C21]'
                    : isMen
                    ? 'hover:text-[#183630]'
                    : isPochettes
                    ? 'hover:text-[#985527]'
                    : 'hover:text-zinc-950'
                }`}
              >
                {t.nav.womenShort}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('pochettes')}
                aria-label={t.nav.mobilePochettes}
                className={`py-1 transition-colors cursor-pointer ${
                  activeView === 'pochettes'
                    ? isWomen
                      ? 'text-[#4A1C21] font-bold border-b-2 border-[#4A1C21]'
                      : isMen
                      ? 'text-[#183630] font-bold border-b-2 border-[#183630]'
                      : isPochettes
                      ? 'text-[#263B4A] font-bold border-b-2 border-[#263B4A]'
                      : 'text-zinc-950 font-bold border-b-2 border-zinc-950'
                    : isWomen
                    ? 'hover:text-[#4A1C21]'
                    : isMen
                    ? 'hover:text-[#183630]'
                    : isPochettes
                    ? 'hover:text-[#985527]'
                    : 'hover:text-zinc-950'
                }`}
              >
                {t.nav.pochettesShort}
              </button>
            </nav>
          </div>

          {/* Center Slot: Brand Logo (Mathematically Centered) */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-auto z-20">
            <button
              type="button"
              onClick={() => onNavigate('gateway')}
              aria-label="MAGICOO STORE"
              className="flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-950"
            >
              <img
                src="images/brand_logo.png"
                alt="MAGICOO STORE"
                className="h-7 md:h-8 w-auto max-w-[130px] md:max-w-[160px] object-contain transition-all duration-300 brightness-[0.18] contrast-125"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.dataset.triedFallback) {
                    target.dataset.triedFallback = 'true';
                    target.src =
                      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/Cream%20Black%20and%20Blue%20Minimalist%20Luxury%20Brand%20Logo%20(400%20x%20100%20px).png';
                  }
                }}
              />
            </button>
          </div>

          {/* Right Slot: Two circular badge icons (Notification Bell + Shopping Cart) */}
          <div className="flex items-center gap-1.5 md:gap-2 z-10">
            {/* 1. Notification Bell Button with Terracotta/Burgundy/Forest Badge (Opens Full Page) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => onOpenNotifications?.()}
                aria-label={`Notifications (${notificationCount} unread)`}
                className={`relative min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors cursor-pointer rounded-full ${
                  isWomen
                    ? 'text-[#4A1C21] hover:text-[#261114] hover:bg-[#4A1C21]/8'
                    : isMen
                    ? 'text-[#183630] hover:text-[#102621] hover:bg-[#183630]/8'
                    : isPochettes
                    ? 'text-[#263B4A] hover:text-[#1B2B36] hover:bg-[#263B4A]/8'
                    : 'text-zinc-800 hover:text-zinc-950 hover:bg-black/5'
                }`}
              >
                <Bell className="w-5 h-5 stroke-[1.8]" />
                {notificationCount > 0 && (
                  <span
                    className={`absolute top-2 end-2 min-w-[17px] h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center shadow-xs ${
                      isWomen
                        ? 'bg-[#4A1C21] text-[#F7F3E9]'
                        : isMen
                        ? 'bg-[#183630] text-[#E5C690] ring-1 ring-[#E5C690]/40'
                        : isPochettes
                        ? 'bg-[#263B4A] text-[#E8BE8F] ring-1 ring-[#C78A54]/45'
                        : 'bg-[#7D3C1B] text-white'
                    }`}
                  >
                    {notificationCount}
                  </span>
                )}
              </button>
            </div>

            {/* 2. Shopping Cart Button with Badge */}
            <div className="relative">
              <button
                type="button"
                onClick={onOpenBag}
                aria-label={t.nav.openBagAria(cartCount)}
                className={`relative min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors cursor-pointer rounded-full ${
                  isWomen
                    ? 'text-[#4A1C21] hover:text-[#261114] hover:bg-[#4A1C21]/8'
                    : isMen
                    ? 'text-[#183630] hover:text-[#102621] hover:bg-[#183630]/8'
                    : isPochettes
                    ? 'text-[#263B4A] hover:text-[#1B2B36] hover:bg-[#263B4A]/8'
                    : 'text-zinc-800 hover:text-zinc-950 hover:bg-black/5'
                }`}
              >
                <ShoppingCart className="w-5 h-5 stroke-[1.8]" />
                {cartCount > 0 && (
                  <span
                    className={`absolute top-2 end-2 min-w-[17px] h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center shadow-xs ${
                      isWomen
                        ? 'bg-[#4A1C21] text-[#F7F3E9]'
                        : isMen
                        ? 'bg-[#183630] text-[#E5C690] ring-1 ring-[#E5C690]/40'
                        : isPochettes
                        ? 'bg-[#263B4A] text-[#E8BE8F] ring-1 ring-[#C78A54]/45'
                        : 'bg-[#7D3C1B] text-white'
                    }`}
                  >
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ROW 2: Modern Search Input & Filter Tuning Button */}
        <div className="flex items-center gap-2.5 mt-2 md:mt-2.5">
          {/* Pill Search Input */}
          <div className="relative flex-1">
            <div
              className={`flex items-center h-10 md:h-11 px-3.5 rounded-full md:rounded-2xl transition-all duration-200 border ${
                isWomen
                  ? 'bg-[#FBF9F3] border-[#4A1C21]/20 text-[#261114] shadow-[0_2px_8px_rgba(74,28,33,0.04)] focus-within:border-[#4A1C21]'
                  : isMen
                  ? 'bg-[#FAF8F4] border-[#183630]/20 text-[#112622] shadow-[0_2px_8px_rgba(24,54,48,0.04)] focus-within:border-[#183630]'
                  : isPochettes
                  ? 'bg-[#FAF7F0] border-[#263B4A]/20 text-[#1B2B36] shadow-[0_2px_8px_rgba(38,59,74,0.04)] focus-within:border-[#985527]'
                  : 'bg-white border-[#E8E2D7] text-zinc-900 shadow-[0_2px_8px_rgba(0,0,0,0.03)] focus-within:border-zinc-400'
              }`}
            >
              <Search
                className={`w-4 h-4 shrink-0 transition-colors ${
                  isWomen
                    ? 'text-[#6E5A58]'
                    : isMen
                    ? 'text-[#425B54]'
                    : isPochettes
                    ? 'text-[#4D606E]'
                    : 'text-zinc-400'
                }`}
              />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder={searchPlaceholderText}
                className={`w-full bg-transparent px-2.5 text-xs md:text-sm font-medium focus:outline-none ${
                  isWomen
                    ? 'placeholder:text-[#8A7976]'
                    : isMen
                    ? 'placeholder:text-[#6B7F79]'
                    : isPochettes
                    ? 'placeholder:text-[#6B7E8C]'
                    : 'placeholder:text-zinc-400'
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange?.('')}
                  aria-label="Clear search"
                  className={`p-1 cursor-pointer ${
                    isWomen
                      ? 'text-[#6E5A58] hover:text-[#4A1C21]'
                      : isMen
                      ? 'text-[#425B54] hover:text-[#183630]'
                      : isPochettes
                      ? 'text-[#4D606E] hover:text-[#263B4A]'
                      : 'text-zinc-400 hover:text-zinc-600'
                  }`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Live Search Autocomplete Dropdown */}
            <AnimatePresence>
              {searchFocused && searchQuery.trim() && matchingLiveItems.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className={`absolute top-full start-0 end-0 mt-1.5 rounded-2xl shadow-2xl border p-2 z-50 max-h-[320px] overflow-y-auto ${
                    isWomen
                      ? 'bg-[#FBF9F3] border-[#4A1C21]/20 text-[#261114]'
                      : isMen
                      ? 'bg-[#FAF8F4] border-[#183630]/20 text-[#112622]'
                      : isPochettes
                      ? 'bg-[#FAF7F0] border-[#263B4A]/20 text-[#1B2B36]'
                      : 'bg-white border-[#E8E2D7] text-zinc-900'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 opacity-60">
                    Matching Atelier Pieces ({matchingLiveItems.length})
                  </div>
                  {matchingLiveItems.map((item) => {
                    const loc = localizeItem(item, lang);
                    const trimmedImg = item.imageUrl?.trim();
                    const isViewerPage = trimmedImg ? isImgbbPageUrl(trimmedImg) : false;
                    if (trimmedImg && isViewerPage) {
                      warnImageLoadFailure(trimmedImg, 'ibb.co page URL is not a direct image URL');
                    }
                    const thumbSrc =
                      trimmedImg && !isViewerPage ? trimmedImg : PRODUCT_IMAGE_PLACEHOLDER;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseDown={() => handleSelectSearchItem(item)}
                        className={`w-full flex items-center gap-3 p-2 rounded-xl text-start transition-colors cursor-pointer ${
                          isWomen
                            ? 'hover:bg-[#EFEAD8]'
                            : isMen
                            ? 'hover:bg-[#E3DAC9]/75'
                            : isPochettes
                            ? 'hover:bg-[#EAE1D0]/75'
                            : 'hover:bg-[#FAF7F2]'
                        }`}
                      >
                        <img
                          src={thumbSrc}
                          alt={loc.name}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const target = e.currentTarget;
                            if (!target.dataset.triedFallback) {
                              if (trimmedImg) {
                                warnImageLoadFailure(trimmedImg);
                              }
                              target.dataset.triedFallback = 'true';
                              target.src = PRODUCT_IMAGE_PLACEHOLDER;
                            }
                          }}
                          className="w-10 h-10 rounded-lg object-cover bg-zinc-200 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold truncate">{loc.name}</p>
                          <p className="text-[11px] opacity-70 truncate">
                            {loc.category}
                            {item.subCategory ? ` · ${formatSubCategoryLabel(item.subCategory)}` : ''}
                            {' · '}
                            {item.sku}
                          </p>
                        </div>
                        <span className="text-xs font-bold shrink-0">
                          {formatCurrency(item.price)}
                        </span>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Filter Tuning Button with SlidersHorizontal icon */}
          <button
            type="button"
            onClick={() => setFilterSheetOpen(true)}
            aria-label={
              lang === 'fr'
                ? 'Options de filtrage'
                : lang === 'ar'
                  ? 'خيارات التصفية'
                  : 'Filter options'
            }
            className={`w-10 h-10 md:h-11 md:w-11 shrink-0 flex items-center justify-center rounded-full md:rounded-2xl border transition-all duration-200 cursor-pointer ${
              isWomen
                ? 'bg-[#FBF9F3] border-[#4A1C21]/20 text-[#4A1C21] shadow-[0_2px_8px_rgba(74,28,33,0.04)] hover:bg-[#4A1C21] hover:text-[#F7F3E9]'
                : isMen
                ? 'bg-[#FAF8F4] border-[#183630]/20 text-[#183630] shadow-[0_2px_8px_rgba(24,54,48,0.04)] hover:bg-[#183630] hover:text-[#F2EDE3]'
                : isPochettes
                ? 'bg-[#FAF7F0] border-[#263B4A]/20 text-[#263B4A] shadow-[0_2px_8px_rgba(38,59,74,0.04)] hover:bg-[#263B4A] hover:text-[#F4EFE4]'
                : 'bg-white border-[#E8E2D7] text-zinc-800 shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:bg-zinc-50'
            } ${
              selectedCategory && selectedCategory !== 'All'
                ? isWomen
                  ? 'ring-2 ring-[#4A1C21]'
                  : isMen
                  ? 'ring-2 ring-[#183630]'
                  : isPochettes
                  ? 'ring-2 ring-[#985527]'
                  : 'ring-2 ring-[#7D3C1B]'
                : ''
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 stroke-[1.9]" />
          </button>
        </div>
      </div>

      {/* Slide-over Hamburger Menu Drawer */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {menuDrawerOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setMenuDrawerOpen(false)}
                  className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50"
                />
                <motion.aside
                  initial={{ x: dir === 'rtl' ? '100%' : '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: dir === 'rtl' ? '100%' : '-100%' }}
                  transition={{ type: 'spring', damping: 28, stiffness: 300 }}
                  className={`fixed top-0 bottom-0 start-0 w-[310px] max-w-[85vw] h-full z-50 shadow-2xl flex flex-col p-6 overflow-y-auto ${
                    isWomen
                      ? 'bg-[#F4EFE2] text-[#261114] border-e border-[#4A1C21]/15'
                      : isMen
                      ? 'bg-[#F2EDE3] text-[#112622] border-e border-[#183630]/15'
                      : isPochettes
                      ? 'bg-[#F4EFE4] text-[#1B2B36] border-e border-[#263B4A]/15'
                      : 'bg-[#FAF7F2] text-zinc-900 border-e border-[#EBE4D8]'
                  }`}
                >
                  <div className="flex items-center justify-between pb-4 border-b border-inherit/40 mb-6">
                    <img
                      src="images/brand_logo.png"
                      alt="MAGICOO STORE"
                      className="h-6 w-auto object-contain brightness-[0.2]"
                    />
                    <button
                      type="button"
                      onClick={() => setMenuDrawerOpen(false)}
                      aria-label="Close menu"
                      className={`p-2 -me-2 cursor-pointer ${
                        isWomen
                          ? 'text-[#6E5A58] hover:text-[#4A1C21]'
                          : isMen
                          ? 'text-[#425B54] hover:text-[#183630]'
                          : isPochettes
                          ? 'text-[#4D606E] hover:text-[#263B4A]'
                          : 'text-zinc-500 hover:text-zinc-950'
                      }`}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Navigation Items */}
                  <div className="flex flex-col gap-2 mb-8">
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('gateway');
                        setMenuDrawerOpen(false);
                      }}
                      className={`flex items-center justify-between p-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                        activeView === 'gateway'
                          ? isWomen
                            ? 'bg-[#4A1C21] text-[#F7F3E9]'
                            : isMen
                            ? 'bg-[#183630] text-[#F2EDE3]'
                            : isPochettes
                            ? 'bg-[#263B4A] text-[#F4EFE4]'
                            : 'bg-white shadow-xs text-zinc-950'
                          : isWomen
                          ? 'hover:bg-[#4A1C21]/8'
                          : isMen
                          ? 'hover:bg-[#183630]/8'
                          : isPochettes
                          ? 'hover:bg-[#263B4A]/8'
                          : 'hover:bg-black/5'
                      }`}
                    >
                      <span>{t.nav.collections}</span>
                      <span className="text-xs opacity-60">Portal</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('men');
                        setMenuDrawerOpen(false);
                      }}
                      className={`flex items-center justify-between p-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                        activeView === 'men'
                          ? isWomen
                            ? 'bg-[#4A1C21] text-[#F7F3E9]'
                            : isMen
                            ? 'bg-[#183630] text-[#F2EDE3]'
                            : isPochettes
                            ? 'bg-[#263B4A] text-[#F4EFE4]'
                            : 'bg-white shadow-xs text-zinc-950'
                          : isWomen
                          ? 'hover:bg-[#4A1C21]/8'
                          : isMen
                          ? 'hover:bg-[#183630]/8'
                          : isPochettes
                          ? 'hover:bg-[#263B4A]/8'
                          : 'hover:bg-black/5'
                      }`}
                    >
                      <span>{t.nav.menAccessories}</span>
                      <span className="text-xs opacity-60 tabular-nums">{menCount} Pieces</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('women');
                        setMenuDrawerOpen(false);
                      }}
                      className={`flex items-center justify-between p-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                        activeView === 'women'
                          ? isWomen
                            ? 'bg-[#4A1C21] text-[#F7F3E9]'
                            : isMen
                            ? 'bg-[#183630] text-[#F2EDE3]'
                            : isPochettes
                            ? 'bg-[#263B4A] text-[#F4EFE4]'
                            : 'bg-white shadow-xs text-zinc-950'
                          : isWomen
                          ? 'hover:bg-[#4A1C21]/8'
                          : isMen
                          ? 'hover:bg-[#183630]/8'
                          : isPochettes
                          ? 'hover:bg-[#263B4A]/8'
                          : 'hover:bg-black/5'
                      }`}
                    >
                      <span>{t.nav.womenArticles}</span>
                      <span className="text-xs opacity-60 tabular-nums">{womenCount} Articles</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('pochettes');
                        setMenuDrawerOpen(false);
                      }}
                      className={`flex items-center justify-between p-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                        activeView === 'pochettes'
                          ? isWomen
                            ? 'bg-[#4A1C21] text-[#F7F3E9]'
                            : isMen
                            ? 'bg-[#183630] text-[#F2EDE3]'
                            : isPochettes
                            ? 'bg-[#263B4A] text-[#F4EFE4]'
                            : 'bg-white shadow-xs text-zinc-950'
                          : isWomen
                          ? 'hover:bg-[#4A1C21]/8'
                          : isMen
                          ? 'hover:bg-[#183630]/8'
                          : isPochettes
                          ? 'hover:bg-[#263B4A]/8'
                          : 'hover:bg-black/5'
                      }`}
                    >
                      <span>{t.nav.mobilePochettes}</span>
                      <span className="text-xs opacity-60 tabular-nums">{pochettesCount} Pieces</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onOpenBag();
                        setMenuDrawerOpen(false);
                      }}
                      className={`flex items-center justify-between p-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                        isWomen
                          ? 'hover:bg-[#4A1C21]/8'
                          : isMen
                          ? 'hover:bg-[#183630]/8'
                          : isPochettes
                          ? 'hover:bg-[#263B4A]/8'
                          : 'hover:bg-black/5'
                      }`}
                    >
                      <span>{t.nav.bag}</span>
                      <span
                        className={`min-w-[20px] h-5 px-1.5 rounded-full text-xs font-bold flex items-center justify-center ${
                          isWomen
                            ? 'bg-[#4A1C21] text-[#F7F3E9]'
                            : isMen
                            ? 'bg-[#183630] text-[#E5C690]'
                            : isPochettes
                            ? 'bg-[#263B4A] text-[#E8BE8F]'
                            : 'bg-[#7D3C1B] text-white'
                        }`}
                      >
                        {cartCount}
                      </span>
                    </button>
                  </div>

                  {/* Language Selector */}
                  {onChangeLanguage && (
                    <div className="mb-8 pt-4 border-t border-inherit/40">
                      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider opacity-60 mb-2.5 px-3">
                        <Globe className="w-3.5 h-3.5" />
                        <span>Language / Langue / اللغة</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {LANGUAGE_OPTIONS.map((opt) => (
                          <button
                            key={opt.code}
                            type="button"
                            onClick={() => {
                              onChangeLanguage(opt.code);
                              setMenuDrawerOpen(false);
                            }}
                            className={`py-2 px-3 rounded-xl text-xs font-semibold text-center transition-all cursor-pointer ${
                              lang === opt.code
                                ? isWomen
                                  ? 'bg-[#4A1C21] text-[#F7F3E9] font-bold shadow-xs'
                                  : isMen
                                  ? 'bg-[#183630] text-[#F2EDE3] font-bold shadow-xs'
                                  : isPochettes
                                  ? 'bg-[#263B4A] text-[#F4EFE4] font-bold shadow-xs'
                                  : 'bg-zinc-950 text-white font-bold shadow-xs'
                                : isWomen
                                ? 'bg-[#FBF9F3] text-[#5E4948] hover:text-[#4A1C21] shadow-xs'
                                : isMen
                                ? 'bg-[#FAF8F4] text-[#425B54] hover:text-[#183630] shadow-xs'
                                : isPochettes
                                ? 'bg-[#FAF7F0] text-[#3B5160] hover:text-[#263B4A] shadow-xs'
                                : 'bg-white text-zinc-700 hover:text-zinc-950 shadow-xs'
                            }`}
                          >
                            {opt.nativeLabel}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Atelier Guarantees / Contact */}
                  <div className="mt-auto pt-4 border-t border-inherit/40 text-xs opacity-80 space-y-2">
                    <p className="font-semibold">MAGICOO STORE</p>
                    <p className="text-[11px] leading-relaxed">
                      Curated single-piece luxury mobile accessories & jewelry. Casablanca Atelier.
                    </p>
                  </div>
                </motion.aside>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* Interactive Filter Tuning Popover / Sheet */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {filterSheetOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setFilterSheetOpen(false)}
                  className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50"
                />
                <motion.div
                  initial={{ opacity: 0, y: 30, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 30, scale: 0.96 }}
                  transition={{ type: 'spring', damping: 26, stiffness: 320 }}
                  className={`fixed inset-x-4 bottom-6 md:inset-auto md:top-28 md:end-8 md:w-[380px] z-50 rounded-3xl shadow-2xl border p-5 max-h-[85vh] overflow-y-auto ${
                    isWomen
                      ? 'bg-[#FBF9F3] border-[#4A1C21]/20 text-[#261114]'
                      : isMen
                      ? 'bg-[#FAF8F4] border-[#183630]/20 text-[#112622]'
                      : isPochettes
                      ? 'bg-[#FAF7F0] border-[#263B4A]/20 text-[#1B2B36]'
                      : 'bg-white border-[#E8E2D7] text-zinc-900'
                  }`}
                >
                  <div className="flex items-center justify-between pb-3 border-b border-inherit/40 mb-4">
                    <div className="flex items-center gap-2">
                      <SlidersHorizontal
                        className={`w-4 h-4 ${
                          isWomen
                            ? 'text-[#4A1C21]'
                            : isMen
                            ? 'text-[#183630]'
                            : isPochettes
                            ? 'text-[#263B4A]'
                            : 'text-[#7D3C1B]'
                        }`}
                      />
                      <h2 className="text-sm font-bold tracking-tight">
                        Filter Collection
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFilterSheetOpen(false)}
                      className={`p-1.5 -me-1 cursor-pointer ${
                        isWomen
                          ? 'text-[#6E5A58] hover:text-[#4A1C21]'
                          : isMen
                          ? 'text-[#425B54] hover:text-[#183630]'
                          : isPochettes
                          ? 'text-[#4D606E] hover:text-[#263B4A]'
                          : 'text-zinc-500 hover:text-zinc-950'
                      }`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Privilege Editions Filter Toggle */}
                  {onTogglePromoOnly && (
                    <div
                      onClick={onTogglePromoOnly}
                      className={`flex items-center justify-between p-3 rounded-2xl mb-4 cursor-pointer transition-colors ${
                        promoOnly
                          ? isWomen
                            ? 'bg-[#4A1C21]/10 border border-[#4A1C21]/35 text-[#4A1C21]'
                            : isMen
                            ? 'bg-[#183630]/10 border border-[#183630]/35 text-[#183630]'
                            : isPochettes
                            ? 'bg-[#263B4A]/10 border border-[#985527]/45 text-[#263B4A]'
                            : 'bg-amber-500/15 border border-amber-500/30 text-amber-700'
                          : isWomen
                          ? 'bg-[#F4EFE2] border border-transparent'
                          : isMen
                          ? 'bg-[#E3DAC9]/70 border border-transparent'
                          : isPochettes
                          ? 'bg-[#EAE1D0]/70 border border-transparent'
                          : 'bg-[#FAF7F2] border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Tag
                          className={`w-4 h-4 ${
                            isWomen
                              ? 'text-[#4A1C21]'
                              : isMen
                              ? 'text-[#183630]'
                              : isPochettes
                              ? 'text-[#985527]'
                              : 'text-amber-600'
                          }`}
                        />
                        <div>
                          <p className="text-xs font-bold">Privilege Editions Only</p>
                          <p className="text-[10px] opacity-70">
                            Show promotional pieces with up to 20% privilege savings
                          </p>
                        </div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                          promoOnly
                            ? isWomen
                              ? 'bg-[#4A1C21] border-[#4A1C21] text-[#F7F3E9]'
                              : isMen
                              ? 'bg-[#183630] border-[#183630] text-[#E5C690]'
                              : isPochettes
                              ? 'bg-[#263B4A] border-[#263B4A] text-[#E8BE8F]'
                              : 'bg-amber-600 border-amber-600 text-white'
                            : isWomen
                            ? 'border-[#4A1C21]/30'
                            : isMen
                            ? 'border-[#183630]/30'
                            : isPochettes
                            ? 'border-[#263B4A]/30'
                            : 'border-zinc-300'
                        }`}
                      >
                        {promoOnly && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </div>
                  )}

                  {/* Category Pills */}
                  <div className="mb-5">
                    <p className="text-[11px] font-bold uppercase tracking-wider opacity-60 mb-2.5">
                      Category
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {filterCategories.map((cat) => {
                        const isSelected =
                          selectedCategory.trim().toLowerCase() === cat.trim().toLowerCase();
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => {
                              onSelectCategory?.(cat);
                              setFilterSheetOpen(false);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                              isSelected
                                ? isWomen
                                  ? 'bg-[#4A1C21] text-[#F7F3E9] shadow-sm'
                                  : isMen
                                  ? 'bg-[#183630] text-[#F2EDE3] shadow-sm'
                                  : isPochettes
                                  ? 'bg-[#263B4A] text-[#F4EFE4] shadow-sm'
                                  : 'bg-[#7D3C1B] text-white shadow-sm'
                                : isWomen
                                ? 'bg-[#F4EFE2] text-[#5E4948] hover:text-[#4A1C21]'
                                : isMen
                                ? 'bg-[#E3DAC9]/75 text-[#3B524C] hover:text-[#183630]'
                                : isPochettes
                                ? 'bg-[#EAE1D0]/75 text-[#3B5160] hover:text-[#263B4A]'
                                : 'bg-[#FAF7F2] text-zinc-700 hover:text-zinc-950'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sub-category Pills (when sub-categories are present) */}
                  {subCategories.length > 1 && onSelectSubCategory && (
                    <div className="mb-5">
                      <p className="text-[11px] font-bold uppercase tracking-wider opacity-60 mb-2.5">
                        {t.store.subCategoryLabel}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {subCategories.map((subCat) => {
                          const isSelected =
                            selectedSubCategory.trim().toLowerCase() === subCat.trim().toLowerCase();
                          const displayLabel =
                            subCat.toLowerCase() === 'all'
                              ? t.categories.All
                              : formatSubCategoryLabel(subCat);
                          return (
                            <button
                              key={subCat}
                              type="button"
                              onClick={() => {
                                onSelectSubCategory(subCat);
                                setFilterSheetOpen(false);
                              }}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                                isSelected
                                  ? isWomen
                                    ? 'bg-[#4A1C21] text-[#F7F3E9] shadow-sm'
                                    : isMen
                                    ? 'bg-[#183630] text-[#F2EDE3] shadow-sm'
                                    : isPochettes
                                    ? 'bg-[#263B4A] text-[#F4EFE4] shadow-sm'
                                    : 'bg-[#7D3C1B] text-white shadow-sm'
                                  : isWomen
                                  ? 'bg-[#F4EFE2] text-[#5E4948] hover:text-[#4A1C21]'
                                  : isMen
                                  ? 'bg-[#E3DAC9]/75 text-[#3B524C] hover:text-[#183630]'
                                  : isPochettes
                                  ? 'bg-[#EAE1D0]/75 text-[#3B5160] hover:text-[#263B4A]'
                                  : 'bg-[#FAF7F2] text-zinc-700 hover:text-zinc-950'
                              }`}
                            >
                              {displayLabel}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 pt-3 border-t border-inherit/40">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCategory?.('All');
                        onSelectSubCategory?.('All');
                        onSearchChange?.('');
                        setFilterSheetOpen(false);
                      }}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                        isWomen
                          ? 'text-[#6E5A58] hover:text-[#4A1C21]'
                          : isMen
                          ? 'text-[#425B54] hover:text-[#183630]'
                          : isPochettes
                          ? 'text-[#4D606E] hover:text-[#263B4A]'
                          : 'text-zinc-500 hover:text-zinc-900'
                      }`}
                    >
                      Reset All
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterSheetOpen(false)}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-bold shadow-xs cursor-pointer transition-colors ${
                        isWomen
                          ? 'bg-[#4A1C21] text-[#F7F3E9] hover:bg-[#361216]'
                          : isMen
                          ? 'bg-[#183630] text-[#F2EDE3] hover:bg-[#102621]'
                          : isPochettes
                          ? 'bg-[#263B4A] text-[#F4EFE4] hover:bg-[#1D2F3C]'
                          : 'bg-zinc-950 text-white'
                      }`}
                    >
                      Apply Filters
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}
    </header>
  );
}
