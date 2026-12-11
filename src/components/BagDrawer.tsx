import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import type { CartEntry, CheckoutCustomer, OrderRecord } from '../types/store';
import {
  getDivisionLabel,
  getTranslations,
  localizeItem,
  type Language,
} from '../utils/i18n';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  computeCartSummary,
  createLocalOrderRecord,
  formatCurrency,
  validateOrderInput,
} from '../utils/storeLogic';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ProductVisual } from './ProductVisual';

interface BagDrawerProps {
  entries: CartEntry[];
  lang: Language;
  theme?: 'neutral' | 'men' | 'women' | 'pochettes';
  isWomenTheme?: boolean;
  backLabel?: string;
  onChangeLanguage: (lang: Language) => void;
  onClose: () => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onOrderComplete: (order: OrderRecord) => void;
}

const INITIAL_CUSTOMER: CheckoutCustomer = {
  fullName: '',
  phone: '',
  address: '',
  city: '',
};

export function BagDrawer({
  entries,
  lang,
  theme,
  isWomenTheme = false,
  backLabel,
  onChangeLanguage,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onOrderComplete,
}: BagDrawerProps) {
  const isWomen = theme === 'women' || (!theme && isWomenTheme);
  const isMen = theme === 'men';
  const isPochettes = theme === 'pochettes';
  const [customer, setCustomer] = useState<CheckoutCustomer>(INITIAL_CUSTOMER);
  const [fieldErrorKeys, setFieldErrorKeys] = useState<
    Array<keyof CheckoutCustomer>
  >([]);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [whatsAppUrl, setWhatsAppUrl] = useState<string>('');

  const t = getTranslations(lang);
  const summary = computeCartSummary(entries);

  useEffect(() => {
    if (entries.length > 0 && confirmedOrder) {
      setConfirmedOrder(null);
      setWhatsAppUrl('');
    }
  }, [entries.length, confirmedOrder]);

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateOrderInput(customer);
    if (!validation.valid) {
      setFieldErrorKeys(Object.keys(validation.errors) as Array<keyof CheckoutCustomer>);
      return;
    }

    setFieldErrorKeys([]);

    const order = createLocalOrderRecord(customer, entries);
    const localizedNames: Record<string, string> = {};
    for (const entry of entries) {
      localizedNames[entry.item.id] = localizeItem(entry.item, lang).name;
    }
    const message = buildWhatsAppOrderMessage(order, localizedNames);
    const url = buildWhatsAppOrderUrl(message);

    setConfirmedOrder(order);
    setWhatsAppUrl(url);
    setCustomer(INITIAL_CUSTOMER);
    onOrderComplete(order);
  };

  const primaryText = isWomen
    ? 'text-[#261114]'
    : isMen
    ? 'text-[#112622]'
    : isPochettes
    ? 'text-[#1B2B36]'
    : 'text-zinc-950';
  const secondaryText = isWomen
    ? 'text-[#6E5A58]'
    : isMen
    ? 'text-[#425B54]'
    : isPochettes
    ? 'text-[#4D606E]'
    : 'text-zinc-500';
  const bodyText = isWomen
    ? 'text-[#5E4948]'
    : isMen
    ? 'text-[#324943]'
    : isPochettes
    ? 'text-[#3B5160]'
    : 'text-zinc-600';
  const borderClass = isWomen
    ? 'border-[#4A1C21]/15'
    : isMen
    ? 'border-[#183630]/15'
    : isPochettes
    ? 'border-[#263B4A]/15'
    : 'border-zinc-200';
  const cardSurface = isWomen
    ? 'rounded-lg bg-[#FBF9F3] border border-[#4A1C21]/18'
    : isMen
    ? 'rounded-2xl bg-[#FAF8F4] border border-[#183630]/18'
    : isPochettes
    ? 'rounded-2xl bg-[#FAF7F0] border border-[#263B4A]/18'
    : 'rounded-2xl bg-white border border-zinc-200/80';
  const inputClass = `w-full h-11 px-3.5 border text-sm focus:outline-none ${
    isWomen
      ? 'rounded-lg bg-[#FBF9F3] border-[#4A1C21]/20 text-[#261114] placeholder:text-[#8A7976] focus:border-[#4A1C21]'
      : isMen
      ? 'rounded-xl bg-[#FAF8F4] border-[#183630]/20 text-[#112622] placeholder:text-[#6B7F79] focus:border-[#183630]'
      : isPochettes
      ? 'rounded-xl bg-[#FAF7F0] border-[#263B4A]/20 text-[#1B2B36] placeholder:text-[#6B7E8C] focus:border-[#985527]'
      : 'rounded-xl bg-white border-zinc-200 text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950'
  }`;
  const errorTextClass = isWomen
    ? 'text-xs text-[#991B1B] mt-1'
    : 'text-xs text-red-700 mt-1';

  return (
    <section
      aria-labelledby="bag-heading"
      className="max-w-6xl mx-auto px-4 md:px-8 pt-3.5 pb-24 md:py-10"
    >
      {/* Top Page Utility Bar (hidden on sub-pages) */}
      <div
        aria-hidden="true"
        className={`hidden items-center justify-between gap-3 pb-4 border-b ${borderClass}`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={backLabel ?? t.nav.backToCollections}
          title={backLabel ?? t.nav.backToCollections}
          className={`hidden w-10 h-10 border items-center justify-center transition-colors cursor-pointer ${
            isWomen
              ? 'rounded-lg bg-[#FBF9F3] border-[#4A1C21]/20 text-[#4A1C21] hover:bg-[#EFEAD8]'
              : isMen
              ? 'rounded-xl bg-[#FAF8F4] border-[#183630]/20 text-[#183630] hover:bg-[#E3DAC9]'
              : isPochettes
              ? 'rounded-xl bg-[#FAF7F0] border-[#263B4A]/20 text-[#263B4A] hover:bg-[#EAE1D0]'
              : 'rounded-xl bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-50'
          }`}
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
        </button>

        <LanguageSwitcher
          lang={lang}
          variant={isWomen ? 'crimson' : isMen ? 'forest' : isPochettes ? 'slate' : 'light'}
          onChange={onChangeLanguage}
        />
      </div>

      {/* Page Heading */}
      <div className="pt-5 pb-6 flex flex-wrap items-baseline justify-between gap-3">
        <h1
          id="bag-heading"
          className={`text-3xl md:text-4xl font-semibold ${
            isWomen
              ? 'font-women-display text-[#261114] ltr:tracking-[0.06em] ltr:uppercase'
              : isMen
              ? 'font-display text-[#112622] tracking-tight'
              : isPochettes
              ? 'font-display text-[#1B2B36] tracking-tight'
              : 'font-display text-zinc-950 tracking-tight'
          }`}
        >
          {confirmedOrder ? t.bag.confirmedTitle : t.bag.title}
        </h1>
        {!confirmedOrder && (
          <p className={`text-xs font-medium tabular-nums ${secondaryText}`}>
            {t.bag.pieceCount(summary.totalQuantity)}
          </p>
        )}
      </div>

      {/* Main Content */}
      {confirmedOrder ? (
        <div className={`max-w-xl mx-auto p-6 md:p-8 space-y-5 ${cardSurface}`}>
          <div
            className={`rounded-xl border p-4 flex items-start gap-3 ${
              isWomen
                ? 'bg-[#EFEAD8] border-[#4A1C21]/18'
                : isMen
                ? 'bg-[#E3DAC9]/70 border-[#183630]/18'
                : isPochettes
                ? 'bg-[#EAE1D0]/75 border-[#263B4A]/18'
                : 'bg-zinc-50 border-zinc-200'
            }`}
          >
            <CheckCircle2
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                isWomen
                  ? 'text-[#4A1C21]'
                  : isMen
                  ? 'text-[#183630]'
                  : isPochettes
                  ? 'text-[#985527]'
                  : 'text-emerald-700'
              }`}
            />
            <div>
              <p className={`text-sm font-semibold ${primaryText}`}>
                {t.bag.orderConfirmedBanner(confirmedOrder.orderNumber)}
              </p>
              <p className={`text-xs mt-0.5 ${bodyText}`}>
                {t.bag.orderConfirmedStatus}
              </p>
            </div>
          </div>

          <div className={`space-y-1.5 text-xs ${bodyText}`}>
            <p className={`font-medium ${primaryText}`}>
              {t.bag.deliveryRecipient}
            </p>
            <p>{confirmedOrder.customer.fullName}</p>
            <p dir="ltr" className="text-start">
              {confirmedOrder.customer.phone}
            </p>
            <p>
              {confirmedOrder.customer.address}, {confirmedOrder.customer.city}
            </p>
          </div>

          <div className={`border-t pt-3 space-y-2.5 ${borderClass}`}>
            {confirmedOrder.items.map((line) => {
              const localizedName = t.items[line.id]?.name ?? line.name;
              return (
                <div
                  key={line.id}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className={`font-medium ${primaryText}`}>
                      {localizedName} × {line.quantity}
                    </p>
                    <p className={secondaryText}>
                      {getDivisionLabel(line.division, lang)} ·{' '}
                      <span dir="ltr">{line.sku}</span>
                    </p>
                  </div>
                  <span
                    dir="ltr"
                    className={`font-mono tabular-nums font-medium ${primaryText}`}
                  >
                    {formatCurrency(line.unitPrice * line.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          <div
            className={`border-t pt-3 flex items-center justify-between text-sm font-semibold ${borderClass} ${primaryText}`}
          >
            <span>{t.bag.totalCod}</span>
            <span dir="ltr" className="font-mono tabular-nums">
              {formatCurrency(confirmedOrder.total)}
            </span>
          </div>

          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-12 rounded-xl bg-[#1F7A4C] hover:bg-[#18623D] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{t.bag.sendWhatsappCta}</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>

          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              setWhatsAppUrl('');
              onClose();
            }}
            className={`w-full h-12 text-sm font-medium transition-colors cursor-pointer ${
              isWomen
                ? 'rounded-lg bg-[#4A1C21] text-[#F7F3E9] hover:bg-[#361216]'
                : isMen
                ? 'rounded-xl bg-[#183630] text-[#F2EDE3] border border-[#E5C690]/35 hover:bg-[#102621]'
                : isPochettes
                ? 'rounded-xl bg-[#263B4A] text-[#F4EFE4] border border-[#C78A54]/45 hover:bg-[#1D2F3C]'
                : 'rounded-xl bg-zinc-950 text-white hover:bg-zinc-800'
            }`}
          >
            {t.bag.continueBrowsing}
          </button>
        </div>
      ) : entries.length === 0 ? (
        <div className={`max-w-lg mx-auto py-14 px-6 text-center space-y-4 ${cardSurface}`}>
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto ${
              isWomen
                ? 'bg-[#EFEAD8] border border-[#4A1C21]/18 text-[#4A1C21]'
                : isMen
                ? 'bg-[#E3DAC9]/70 border border-[#183630]/18 text-[#183630]'
                : isPochettes
                ? 'bg-[#EAE1D0]/75 border border-[#263B4A]/18 text-[#263B4A]'
                : 'bg-zinc-100 text-zinc-400'
            }`}
          >
            <ShoppingBag className="w-5 h-5" />
          </div>
          <p className={`text-base font-medium ${primaryText}`}>
            {t.bag.emptyTitle}
          </p>
          <p className={`text-xs max-w-xs mx-auto ${secondaryText}`}>
            {t.bag.emptySubtitle}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`min-h-[44px] px-6 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                isWomen
                  ? 'rounded-lg bg-[#4A1C21] text-[#F7F3E9] hover:bg-[#361216]'
                  : isMen
                  ? 'rounded-xl bg-[#183630] text-[#F2EDE3] border border-[#E5C690]/35 hover:bg-[#102621]'
                  : isPochettes
                  ? 'rounded-xl bg-[#263B4A] text-[#F4EFE4] border border-[#C78A54]/45 hover:bg-[#1D2F3C]'
                  : 'rounded-xl bg-zinc-950 text-white hover:bg-zinc-800'
              }`}
            >
              {t.bag.continueBrowsing}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Shipping Progress & Itemized List */}
          <div className="lg:col-span-7 space-y-4">
            <div
              className={`rounded-xl px-4 py-3 text-xs ${
                isWomen
                  ? 'bg-[#EFEAD8] border border-[#4A1C21]/18 text-[#5E4948]'
                  : isMen
                  ? 'bg-[#E3DAC9]/70 border border-[#183630]/18 text-[#324943]'
                  : isPochettes
                  ? 'bg-[#EAE1D0]/75 border border-[#263B4A]/18 text-[#3B5160]'
                  : 'bg-zinc-100 text-zinc-700'
              }`}
            >
              {summary.amountUntilFreeShipping === 0 ? (
                <span className={`font-medium ${primaryText}`}>
                  {t.bag.freeDeliveryUnlocked}
                </span>
              ) : (
                <span>
                  {t.bag.addMoreForFreeDelivery(
                    formatCurrency(summary.amountUntilFreeShipping)
                  )}
                </span>
              )}
            </div>

            <div className={`px-4 md:px-5 ${cardSurface}`}>
              <ul
                className={`divide-y ${
                  isWomen
                    ? 'divide-[#4A1C21]/12'
                    : isMen
                    ? 'divide-[#183630]/12'
                    : isPochettes
                    ? 'divide-[#263B4A]/12'
                    : 'divide-zinc-200'
                }`}
              >
                {entries.map(({ item, quantity }) => {
                  const localized = localizeItem(item, lang);
                  return (
                    <li key={item.id} className="py-4 flex gap-4">
                      <div
                        className={`w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden shrink-0 ${
                          isWomen
                            ? 'bg-[#EFEAD8]'
                            : isMen
                            ? 'bg-[#EAE2D3]'
                            : isPochettes
                            ? 'bg-[#EAE1D0]'
                            : 'bg-zinc-50'
                        }`}
                      >
                        <ProductVisual
                          item={localized}
                          fallbackLabel={t.card.specimenFallback}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className={`text-sm md:text-base font-semibold truncate ${primaryText}`}>
                            {localized.name}
                          </p>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            aria-label={t.bag.removeAria(localized.name)}
                            className={`min-h-[36px] min-w-[36px] -mt-1 -me-1 flex items-center justify-center transition-colors cursor-pointer ${
                              isWomen
                                ? 'text-[#6E5A58] hover:text-[#4A1C21]'
                                : isMen
                                ? 'text-[#425B54] hover:text-[#183630]'
                                : isPochettes
                                ? 'text-[#4D606E] hover:text-[#263B4A]'
                                : 'text-zinc-400 hover:text-zinc-900'
                            }`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className={`text-xs ${secondaryText}`}>
                          {getDivisionLabel(item.division, lang)}
                        </p>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div
                            className={`inline-flex items-center border rounded-lg ${borderClass}`}
                          >
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.id, -1)}
                              aria-label={t.bag.decreaseQtyAria(localized.name)}
                              className={`min-h-[36px] min-w-[36px] flex items-center justify-center ${
                                isWomen
                                  ? 'text-[#4A1C21] hover:bg-[#EFEAD8]'
                                  : isMen
                                  ? 'text-[#183630] hover:bg-[#E3DAC9]/75'
                                  : isPochettes
                                  ? 'text-[#263B4A] hover:bg-[#EAE1D0]/75'
                                  : 'text-zinc-700 hover:bg-zinc-50'
                              }`}
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span
                              dir="ltr"
                              className={`px-2.5 text-xs font-mono tabular-nums ${primaryText}`}
                            >
                              {quantity}
                            </span>
                            <button
                              type="button"
                              disabled={quantity >= item.stock}
                              onClick={() => onUpdateQuantity(item.id, 1)}
                              aria-label={t.bag.increaseQtyAria(localized.name)}
                              className={`min-h-[36px] min-w-[36px] flex items-center justify-center disabled:opacity-35 ${
                                isWomen
                                  ? 'text-[#4A1C21] hover:bg-[#EFEAD8]'
                                  : isMen
                                  ? 'text-[#183630] hover:bg-[#E3DAC9]/75'
                                  : isPochettes
                                  ? 'text-[#263B4A] hover:bg-[#EAE1D0]/75'
                                  : 'text-zinc-700 hover:bg-zinc-50'
                              }`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span
                            dir="ltr"
                            className={`text-sm font-semibold tabular-nums ${primaryText}`}
                          >
                            {formatCurrency(item.price * quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Right Column: Summary & Checkout Form */}
          <div className={`lg:col-span-5 p-5 md:p-6 space-y-5 ${cardSurface}`}>
            <div className="space-y-2 text-xs">
              <div className={`flex justify-between ${bodyText}`}>
                <span>{t.bag.subtotal}</span>
                <span dir="ltr" className="font-mono tabular-nums">
                  {formatCurrency(summary.subtotal)}
                </span>
              </div>
              <div className={`flex justify-between ${bodyText}`}>
                <span>{t.bag.delivery}</span>
                <span
                  dir={summary.shippingFee === 0 ? undefined : 'ltr'}
                  className={
                    summary.shippingFee === 0
                      ? `font-medium ${primaryText}`
                      : 'font-mono tabular-nums'
                  }
                >
                  {summary.shippingFee === 0
                    ? t.bag.free
                    : formatCurrency(summary.shippingFee)}
                </span>
              </div>
              <div
                className={`border-t pt-3 flex justify-between text-sm font-semibold ${borderClass} ${primaryText}`}
              >
                <span>{t.bag.totalCod}</span>
                <span dir="ltr" className="font-mono tabular-nums">
                  {formatCurrency(summary.total)}
                </span>
              </div>
            </div>

            <form
              onSubmit={handleCheckoutSubmit}
              noValidate
              className={`space-y-3 pt-4 border-t ${borderClass}`}
            >
              <p className={`text-xs font-semibold ${primaryText}`}>
                {t.bag.checkoutHeading}
              </p>

              <div>
                <label
                  htmlFor="checkout-name"
                  className={`block text-xs mb-1 ${bodyText}`}
                >
                  {t.bag.fullName}
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={customer.fullName}
                  onChange={(e) =>
                    setCustomer((prev) => ({
                      ...prev,
                      fullName: e.target.value,
                    }))
                  }
                  placeholder={t.bag.fullNamePlaceholder}
                  className={inputClass}
                />
                {fieldErrorKeys.includes('fullName') && (
                  <p className={errorTextClass}>
                    {t.bag.validationErrors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className={`block text-xs mb-1 ${bodyText}`}
                >
                  {t.bag.phone}
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={customer.phone}
                  onChange={(e) =>
                    setCustomer((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder={t.bag.phonePlaceholder}
                  className={inputClass}
                />
                {fieldErrorKeys.includes('phone') && (
                  <p className={errorTextClass}>
                    {t.bag.validationErrors.phone}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="checkout-address"
                    className={`block text-xs mb-1 ${bodyText}`}
                  >
                    {t.bag.address}
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    value={customer.address}
                    onChange={(e) =>
                      setCustomer((prev) => ({
                        ...prev,
                        address: e.target.value,
                      }))
                    }
                    placeholder={t.bag.addressPlaceholder}
                    className={inputClass}
                  />
                  {fieldErrorKeys.includes('address') && (
                    <p className={errorTextClass}>
                      {t.bag.validationErrors.address}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-city"
                    className={`block text-xs mb-1 ${bodyText}`}
                  >
                    {t.bag.city}
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    value={customer.city}
                    onChange={(e) =>
                      setCustomer((prev) => ({ ...prev, city: e.target.value }))
                    }
                    placeholder={t.bag.cityPlaceholder}
                    className={inputClass}
                  />
                  {fieldErrorKeys.includes('city') && (
                    <p className={errorTextClass}>
                      {t.bag.validationErrors.city}
                    </p>
                  )}
                </div>
              </div>

              {submitError && (
                <p
                  role="alert"
                  className={`text-xs font-medium ${
                    isWomen ? 'text-[#991B1B]' : 'text-red-700'
                  }`}
                >
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                className={`w-full h-12 text-sm font-medium inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer ${
                  isWomen
                    ? 'rounded-lg bg-[#4A1C21] text-[#F7F3E9] hover:bg-[#361216]'
                    : isMen
                    ? 'rounded-xl bg-[#183630] text-[#F2EDE3] border border-[#E5C690]/35 hover:bg-[#102621]'
                    : isPochettes
                    ? 'rounded-xl bg-[#263B4A] text-[#F4EFE4] border border-[#C78A54]/45 hover:bg-[#1D2F3C]'
                    : 'rounded-xl bg-zinc-950 text-white hover:bg-zinc-800'
                }`}
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t.bag.confirmOrderWithPrice(formatCurrency(summary.total))}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
