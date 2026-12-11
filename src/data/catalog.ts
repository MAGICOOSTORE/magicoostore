import type { AccessoryItem, StoreOverview } from '../types/store';
import menAccessoriesJson from './menAccessories.json';
import womenArticlesJson from './womenArticles.json';
import pochettesJson from './pochettes.json';

export const MEN_ACCESSORIES: AccessoryItem[] = menAccessoriesJson as AccessoryItem[];
export const WOMEN_ARTICLES: AccessoryItem[] = womenArticlesJson as AccessoryItem[];
export const POCHETTES: AccessoryItem[] = pochettesJson as AccessoryItem[];

export const ALL_CATALOG_ITEMS: AccessoryItem[] = [
  ...MEN_ACCESSORIES,
  ...WOMEN_ARTICLES,
  ...POCHETTES,
];

function filterByCategoryAndQuery(
  items: AccessoryItem[],
  category?: string,
  query?: string
): AccessoryItem[] {
  const cat = category?.trim().toLowerCase();
  const q = query?.trim().toLowerCase();

  return items.filter((item) => {
    const matchesCat = !cat || cat === 'all' || item.category.toLowerCase() === cat;
    if (!matchesCat) return false;
    if (!q) return true;
    return [item.name, item.category, item.material, item.finish, item.sku]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });
}

export function getAllMenAccessories(category?: string, query?: string): AccessoryItem[] {
  return filterByCategoryAndQuery(MEN_ACCESSORIES, category, query);
}

export function getAllWomenArticles(category?: string, query?: string): AccessoryItem[] {
  return filterByCategoryAndQuery(WOMEN_ARTICLES, category, query);
}

export function getAllPochettes(query?: string): AccessoryItem[] {
  return filterByCategoryAndQuery(POCHETTES, undefined, query);
}

export function getStoreOverview(): StoreOverview {
  const womenPromos = WOMEN_ARTICLES.filter(
    (item) => typeof item.originalPrice === 'number' && item.originalPrice > item.price
  );
  const menPromos = MEN_ACCESSORIES.filter(
    (item) => typeof item.originalPrice === 'number' && item.originalPrice > item.price
  );
  const promoItems = womenPromos.flatMap((wItem, idx) =>
    menPromos[idx] ? [wItem, menPromos[idx]] : [wItem]
  );
  if (menPromos.length > womenPromos.length) {
    promoItems.push(...menPromos.slice(womenPromos.length));
  }

  return {
    men: {
      databaseName: 'men_accessories_single',
      itemCount: MEN_ACCESSORIES.length,
      categories: Array.from(new Set(MEN_ACCESSORIES.map((item) => item.category))),
      heroImage: 'images/gateway_men_accessories_1796593053207.jpg',
    },
    women: {
      databaseName: 'women_articles_single',
      itemCount: WOMEN_ARTICLES.length,
      categories: Array.from(new Set(WOMEN_ARTICLES.map((item) => item.category))),
      heroImage: 'images/gateway_women_articles_1796593052986.jpg',
    },
    pochettes: {
      databaseName: 'pochettes_single',
      itemCount: POCHETTES.length,
      categories: Array.from(new Set(POCHETTES.map((item) => item.category))),
      heroImage: 'images/gateway_mobile_pochettes_1796771549824.jpg',
    },
    promoItems,
  };
}
