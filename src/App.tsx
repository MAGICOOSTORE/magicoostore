import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BagDrawer } from './components/BagDrawer';
import { GatewayPortal } from './components/GatewayPortal';
import { MobileBottomDock } from './components/MobileBottomDock';
import { NotificationsPage } from './components/NotificationsPage';
import { ProductDetailSheet } from './components/ProductDetailSheet';
import { StoreView } from './components/StoreView';
import { TopBar } from './components/TopBar';
import type {
  AccessoryItem,
  CartEntry,
  OrderRecord,
  StoreCollection,
  StoreOverview,
} from './types/store';
import {
  getDirection,
  getTranslations,
  isValidLanguage,
  localizeItem,
  parseLanguageFromSearch,
  type Language,
} from './utils/i18n';
import { computeCartSummary, parseStoreFromSearch } from './utils/storeLogic';

const FLOW_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function getInitialLanguage(): Language {
  const fromUrl = parseLanguageFromSearch(window.location.search);
  if (fromUrl) return fromUrl;
  try {
    const stored = window.localStorage.getItem('sera_lang');
    if (isValidLanguage(stored)) return stored;
  } catch {
    // Ignore storage access restrictions
  }
  return 'en';
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [activeView, setActiveView] = useState<'gateway' | StoreCollection>(() => {
    const fromUrl = parseStoreFromSearch(window.location.search);
    return fromUrl ?? 'gateway';
  });
  const [overview, setOverview] = useState<StoreOverview | null>(null);
  const [inspectedItem, setInspectedItem] = useState<AccessoryItem | null>(null);
  const [bagOpen, setBagOpen] = useState(
    () => new URLSearchParams(window.location.search).get('page') === 'bag'
  );
  const [notificationsOpen, setNotificationsOpen] = useState(
    () => new URLSearchParams(window.location.search).get('page') === 'privileges'
  );
  const [unreadNotifications, setUnreadNotifications] = useState(3);
  const [cart, setCart] = useState<CartEntry[]>(() => {
    try {
      const stored = window.localStorage.getItem('sera_cart');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (e) => e && e.item && typeof e.item.id === 'string' && typeof e.quantity === 'number'
          );
        }
      }
    } catch {
      // Ignore storage access restrictions
    }
    return [];
  });
  const [refreshToken, setRefreshToken] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [promoOnly, setPromoOnly] = useState(false);
  const [allItems, setAllItems] = useState<AccessoryItem[]>([]);

  const t = getTranslations(lang);
  const dir = getDirection(lang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.title = t.documentTitle;
    try {
      window.localStorage.setItem('sera_lang', lang);
    } catch {
      // Ignore storage access restrictions
    }
  }, [lang, dir, t.documentTitle]);

  useEffect(() => {
    try {
      window.localStorage.setItem('sera_cart', JSON.stringify(cart));
    } catch {
      // Ignore storage access restrictions
    }
  }, [cart]);

  const loadOverview = async () => {
    try {
      const [ovRes, menRes, womenRes, pochettesRes] = await Promise.all([
        fetch('/api/stores/overview'),
        fetch('/api/men/accessories'),
        fetch('/api/women/articles'),
        fetch('/api/pochettes'),
      ]);
      if (ovRes.ok) {
        const data = (await ovRes.json()) as StoreOverview;
        setOverview(data);
      }
      const menData = menRes.ok ? await menRes.json() : { items: [] };
      const womenData = womenRes.ok ? await womenRes.json() : { items: [] };
      const pochettesData = pochettesRes.ok ? await pochettesRes.json() : { items: [] };
      setAllItems([
        ...(menData.items || []),
        ...(womenData.items || []),
        ...(pochettesData.items || []),
      ]);
    } catch {
      // Gateway retains safe static fallback metadata if offline
    }
  };

  useEffect(() => {
    void loadOverview();
  }, [refreshToken]);

  useEffect(() => {
    const handlePopState = () => {
      const nextStore = parseStoreFromSearch(window.location.search);
      const pageParam = new URLSearchParams(window.location.search).get('page');
      setActiveView(nextStore ?? 'gateway');
      setBagOpen(pageParam === 'bag');
      setNotificationsOpen(pageParam === 'privileges');
      setInspectedItem(null);
      const nextLang = parseLanguageFromSearch(window.location.search);
      if (nextLang) {
        setLang(nextLang);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleLanguageChange = (nextLang: Language) => {
    setLang(nextLang);
    const url = new URL(window.location.href);
    url.searchParams.set('lang', nextLang);
    window.history.replaceState({}, '', url.toString());
  };

  const navigateTo = (view: 'gateway' | StoreCollection) => {
    setActiveView(view);
    setInspectedItem(null);
    setBagOpen(false);
    setNotificationsOpen(false);
    const url = new URL(window.location.href);
    url.searchParams.delete('page');
    if (view === 'gateway') {
      url.searchParams.delete('store');
      url.searchParams.delete('autostart');
    } else {
      url.searchParams.set('store', view);
    }
    window.history.pushState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openProductPage = (item: AccessoryItem) => {
    setBagOpen(false);
    setNotificationsOpen(false);
    setInspectedItem(item);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openBagPage = () => {
    setInspectedItem(null);
    setNotificationsOpen(false);
    setNotice(null);
    setBagOpen(true);
    const url = new URL(window.location.href);
    url.searchParams.set('page', 'bag');
    window.history.pushState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openNotificationsPage = () => {
    if (notificationsOpen) {
      closeSubPage();
      return;
    }
    setInspectedItem(null);
    setBagOpen(false);
    setNotice(null);
    setNotificationsOpen(true);
    const url = new URL(window.location.href);
    url.searchParams.set('page', 'privileges');
    window.history.pushState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeSubPage = () => {
    setInspectedItem(null);
    if (bagOpen || notificationsOpen) {
      setBagOpen(false);
      setNotificationsOpen(false);
      const url = new URL(window.location.href);
      url.searchParams.delete('page');
      window.history.pushState({}, '', url.toString());
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => {
      setNotice((current) => (current === message ? null : current));
    }, 2400);
  };

  const handleAddToBag = (item: AccessoryItem) => {
    if (item.stock <= 0) return;
    const localizedName = localizeItem(item, lang).name;

    setCart((prev) => {
      const existing = prev.find((entry) => entry.item.id === item.id);
      if (existing) {
        if (existing.quantity >= item.stock) {
          showNotice(t.notices.maxStockReached(localizedName));
          return prev;
        }
        return prev.map((entry) =>
          entry.item.id === item.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
    showNotice(t.notices.addedToBag(localizedName));
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) => {
          if (entry.item.id !== id) return entry;
          const nextQty = Math.min(entry.item.stock, entry.quantity + delta);
          return { ...entry, quantity: nextQty };
        })
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    setCart((prev) => prev.filter((entry) => entry.item.id !== id));
  };

  const handleOrderComplete = (_order: OrderRecord) => {
    setCart([]);
    try {
      window.localStorage.removeItem('sera_cart');
    } catch {
      // Ignore storage access restrictions
    }
    setRefreshToken((n) => n + 1);
  };

  const cartSummary = computeCartSummary(cart);
  const isWomenTheme =
    inspectedItem?.division === 'women' ||
    (inspectedItem === null && activeView === 'women');
  const isMenTheme =
    inspectedItem?.division === 'men' ||
    (inspectedItem === null && activeView === 'men');
  const isPochettesTheme =
    inspectedItem?.division === 'pochettes' ||
    (inspectedItem === null && activeView === 'pochettes');
  const activeTheme: 'neutral' | 'men' | 'women' | 'pochettes' = isWomenTheme
    ? 'women'
    : isMenTheme
      ? 'men'
      : isPochettesTheme
        ? 'pochettes'
        : 'neutral';
  const currentDockView: 'gateway' | StoreCollection | 'bag' = bagOpen
    ? 'bag'
    : activeView;
  const bagBackLabel =
    activeView === 'men'
      ? t.pdp.backToStore(t.store.menTitle)
      : activeView === 'women'
        ? t.pdp.backToStore(t.store.womenTitle)
        : activeView === 'pochettes'
          ? t.pdp.backToStore(t.pochettes.heading)
          : t.nav.backToCollections;

  return (
    <div
      dir={dir}
      className={`min-h-screen flex flex-col transition-colors duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isWomenTheme
          ? 'bg-[#F4EFE2] text-[#261114] selection:bg-[#4A1C21] selection:text-[#F7F3E9]'
          : isMenTheme
            ? 'bg-[#F2EDE3] text-[#112622] selection:bg-[#183630] selection:text-[#E3DAC9]'
            : isPochettesTheme
              ? 'bg-[#F4EFE4] text-[#1B2B36] selection:bg-[#263B4A] selection:text-[#F4EFE4]'
              : 'bg-zinc-50 text-zinc-950'
      }`}
    >
      <TopBar
        activeView={currentDockView}
        cartCount={cartSummary.totalQuantity}
        lang={lang}
        isWomenTheme={isWomenTheme}
        theme={activeTheme}
        showBack={Boolean(inspectedItem || bagOpen || notificationsOpen)}
        onBack={
          inspectedItem || bagOpen || notificationsOpen
            ? closeSubPage
            : () => navigateTo('gateway')
        }
        onNavigate={navigateTo}
        onOpenBag={openBagPage}
        notificationCount={unreadNotifications}
        onOpenNotifications={openNotificationsPage}
        onChangeLanguage={handleLanguageChange}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => {
          if (cat === 'Phone Pouches') {
            setSelectedCategory('All');
            navigateTo('pochettes');
            return;
          }
          setSelectedCategory(cat);
          if (activeView === 'gateway' || activeView === 'pochettes') {
            navigateTo('men');
          }
        }}
        categories={[
          'All',
          'Timepieces',
          'Jewelry',
          'Leather',
          'Eyewear',
          'Wristwear',
          'Rings',
          'Phone Pouches',
          'Silk',
        ]}
        onInspectItem={openProductPage}
        liveSearchItems={allItems}
        promoOnly={promoOnly}
        onTogglePromoOnly={() => setPromoOnly(!promoOnly)}
        menCount={overview?.men.itemCount ?? 8}
        womenCount={overview?.women.itemCount ?? 8}
        pochettesCount={overview?.pochettes?.itemCount ?? 0}
      />

      <main className="flex-1 relative overflow-x-clip">
        <AnimatePresence mode="popLayout" initial={false}>
          {bagOpen ? (
            <motion.div
              key="bag-page"
              className="w-full"
              initial={{ opacity: 0, y: 18, scale: 1.012 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.985 }}
              transition={{ duration: 0.45, ease: FLOW_EASE }}
            >
              <BagDrawer
                entries={cart}
                lang={lang}
                isWomenTheme={isWomenTheme}
                theme={activeTheme}
                backLabel={bagBackLabel}
                onChangeLanguage={handleLanguageChange}
                onClose={closeSubPage}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                onOrderComplete={handleOrderComplete}
              />
            </motion.div>
          ) : notificationsOpen ? (
            <motion.div
              key="notifications-page"
              className="w-full"
              initial={{ opacity: 0, y: 18, scale: 1.012 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.985 }}
              transition={{ duration: 0.45, ease: FLOW_EASE }}
            >
              <NotificationsPage
                lang={lang}
                isWomenTheme={isWomenTheme}
                theme={activeTheme}
                unreadCount={unreadNotifications}
                backLabel={bagBackLabel}
                allItems={allItems}
                onMarkAllRead={() => setUnreadNotifications(0)}
                onClose={closeSubPage}
                onInspectItem={openProductPage}
                onNavigateDivision={(division) => navigateTo(division)}
              />
            </motion.div>
          ) : inspectedItem ? (
            <motion.div
              key={`product-${inspectedItem.id}`}
              className="w-full"
              initial={{ opacity: 0, y: 18, scale: 1.012 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.985 }}
              transition={{ duration: 0.45, ease: FLOW_EASE }}
            >
              <ProductDetailSheet
                item={inspectedItem}
                lang={lang}
                cartCount={cartSummary.totalQuantity}
                onChangeLanguage={handleLanguageChange}
                onClose={closeSubPage}
                onAddToBag={handleAddToBag}
                onOpenBag={openBagPage}
              />
            </motion.div>
          ) : activeView === 'gateway' ? (
            <motion.div
              key="gateway"
              className="w-full"
              initial={{ opacity: 0, y: 18, scale: 1.01 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.985 }}
              transition={{ duration: 0.48, ease: FLOW_EASE }}
            >
              <GatewayPortal
                overview={overview}
                lang={lang}
                onChangeLanguage={handleLanguageChange}
                onSelectDivision={(division) => navigateTo(division)}
                onInspectItem={openProductPage}
                onAddToBag={handleAddToBag}
              />
            </motion.div>
          ) : (
            <motion.div
              key={activeView}
              className="w-full"
              initial={{ opacity: 0, y: 18, scale: 1.01 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.985 }}
              transition={{ duration: 0.48, ease: FLOW_EASE }}
            >
              <StoreView
                division={activeView}
                lang={lang}
                refreshToken={refreshToken}
                onChangeLanguage={handleLanguageChange}
                onSwitchDivision={(division) => navigateTo(division)}
                onInspectItem={openProductPage}
                onAddToBag={handleAddToBag}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                promoOnly={promoOnly}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Desktop Footer */}
      <footer
        className={`hidden md:block border-t transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isWomenTheme
            ? 'border-[#4A1C21]/15 bg-[#EFEAD8]'
            : isMenTheme
              ? 'border-[#183630]/15 bg-[#E3DAC9]'
              : isPochettesTheme
                ? 'border-[#263B4A]/15 bg-[#EAE1D0]'
                : 'border-zinc-200/80 bg-zinc-50'
        }`}
      >
        <div
          className={`max-w-6xl mx-auto px-8 py-6 flex items-center justify-between text-xs ${
            isWomenTheme
              ? 'text-[#6E5A58]'
              : isMenTheme
                ? 'text-[#3B524C]'
                : isPochettesTheme
                  ? 'text-[#3B5160]'
                  : 'text-zinc-500'
          }`}
        >
          <span>{t.footer.brand}</span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => navigateTo('men')}
              className={`transition-colors cursor-pointer ${
                isWomenTheme
                  ? 'hover:text-[#4A1C21]'
                  : isMenTheme
                    ? 'hover:text-[#183630]'
                    : isPochettesTheme
                      ? 'hover:text-[#985527]'
                      : 'hover:text-zinc-900'
              }`}
            >
              {t.footer.men}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('women')}
              className={`transition-colors cursor-pointer ${
                isWomenTheme
                  ? 'hover:text-[#4A1C21]'
                  : isMenTheme
                    ? 'hover:text-[#183630]'
                    : isPochettesTheme
                      ? 'hover:text-[#985527]'
                      : 'hover:text-zinc-900'
              }`}
            >
              {t.footer.women}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('pochettes')}
              className={`transition-colors cursor-pointer ${
                isWomenTheme
                  ? 'hover:text-[#4A1C21]'
                  : isMenTheme
                    ? 'hover:text-[#183630]'
                    : isPochettesTheme
                      ? 'hover:text-[#985527]'
                      : 'hover:text-zinc-900'
              }`}
            >
              {t.footer.pochettes}
            </button>
          </div>
        </div>
      </footer>

      <MobileBottomDock
        activeView={currentDockView}
        cartCount={cartSummary.totalQuantity}
        lang={lang}
        isWomenTheme={isWomenTheme}
        theme={activeTheme}
        onNavigate={navigateTo}
        onOpenBag={openBagPage}
      />

      {/* Ephemeral Add-to-Bag Feedback Banner */}
      <AnimatePresence>
        {notice && !bagOpen && (
          <motion.button
            type="button"
            onClick={openBagPage}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            role="status"
            aria-live="polite"
            className={`fixed bottom-16 md:bottom-6 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-xl text-xs font-medium shadow-lg whitespace-nowrap cursor-pointer ${
              isWomenTheme
                ? 'bg-[#4A1C21] text-[#F7F3E9] ring-1 ring-[#4A1C21]/20'
                : isMenTheme
                  ? 'bg-[#183630] text-[#F2EDE3] ring-1 ring-[#E5C690]/45'
                  : isPochettesTheme
                    ? 'bg-[#263B4A] text-[#F4EFE4] ring-1 ring-[#C78A54]/55'
                    : 'bg-zinc-950 text-white'
            }`}
          >
            {notice}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
