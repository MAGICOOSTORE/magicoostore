import type {
  AccessoryItem,
  DatabaseSource,
  StoreCollection,
  StoreOverview,
} from '../types/store';
import { getPromotionalItems } from './storeLogic';

export const GOOGLE_SHEETS_API_URL =
  'https://script.google.com/macros/s/AKfycbz4es-XsljpngVDotq-B0flyEzshc6OHcWpZLsG_s_ypVC8J3Rpydu8jNOFBhLWIPe_/exec';

export const PRODUCT_IMAGE_PLACEHOLDER = 'images/product-placeholder.svg';

export interface ApiProductRaw {
  id?: unknown;
  name?: unknown;
  price?: unknown;
  category?: unknown;
  sub_category?: unknown;
  image?: unknown;
  image_url?: unknown;
  imageUrl?: unknown;
  description?: unknown;
  [key: string]: unknown;
}

const warnedImageUrls = new Set<string>();

export function normalizeCatalogLabel(raw: unknown): string {
  if (typeof raw === 'string') {
    return raw.trim().replace(/\s+/g, ' ');
  }
  if (raw !== undefined && raw !== null) {
    return String(raw).trim().replace(/\s+/g, ' ');
  }
  return '';
}

export function isImgbbPageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (host !== 'ibb.co' && host !== 'www.ibb.co') {
      return false;
    }
    const segments = parsed.pathname.split('/').filter(Boolean);
    return segments.length === 1;
  } catch {
    return false;
  }
}

export function warnImageLoadFailure(url: string, reason = 'Failed to load product image'): void {
  const trimmed = url.trim();
  if (!trimmed) return;
  const key = `${reason}:${trimmed}`;
  if (warnedImageUrls.has(key)) return;
  warnedImageUrls.add(key);
  console.warn(`[MAGICOO] ${reason}: ${trimmed}`);
}

export function parseApiPrice(rawPrice: unknown): number {
  if (typeof rawPrice === 'number') {
    return Number.isFinite(rawPrice) && rawPrice >= 0 ? rawPrice : 0;
  }
  if (typeof rawPrice === 'string') {
    const cleaned = rawPrice.trim().replace(/[^\d.,-]/g, '');
    if (!cleaned) return 0;
    // Handle single comma decimal separator like "120,50" vs thousands separators
    const normalized =
      cleaned.includes(',') && !cleaned.includes('.')
        ? cleaned.replace(',', '.')
        : cleaned.replace(/,/g, '');
    const parsed = Number(normalized);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }
  return 0;
}

export function inferDivisionFromCategory(category: string): StoreCollection {
  const normalized = normalizeCatalogLabel(category).toLowerCase();

  if (
    /femme|women|woman|lady|ladies|earring|necklace|scarf|clutch|handbag|pearl|نساء|نسائي|سيدات/.test(
      normalized
    )
  ) {
    return 'women';
  }

  if (
    /pochette|pouch|phone|case|coque|silicone|iphone|samsung|housse|حافظة|جراب/.test(
      normalized
    )
  ) {
    return 'pochettes';
  }

  return 'men';
}

function getDatabaseSourceForDivision(division: StoreCollection): DatabaseSource {
  if (division === 'women') return 'women_articles_single';
  if (division === 'pochettes') return 'pochettes_single';
  return 'men_accessories_single';
}

function getRecordField(
  record: Record<string, unknown>,
  candidateKeys: string[]
): unknown {
  for (const key of candidateKeys) {
    if (key in record && record[key] !== undefined && record[key] !== null) {
      return record[key];
    }
  }
  const normalizedMap = new Map<string, unknown>();
  for (const [rawKey, value] of Object.entries(record)) {
    const cleanKey = rawKey.trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (!normalizedMap.has(cleanKey)) {
      normalizedMap.set(cleanKey, value);
    }
  }
  for (const key of candidateKeys) {
    const cleanCandidate = key.trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (normalizedMap.has(cleanCandidate)) {
      const value = normalizedMap.get(cleanCandidate);
      if (value !== undefined && value !== null) {
        return value;
      }
    }
  }
  return undefined;
}

function collectUrlsFromText(text: string): string[] {
  let value = text.trim();
  if (!value) {
    return [];
  }

  // Strip accidental wrapping quotes from CSV cells
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }

  // Extract URLs from any pasted HTML <img src="..."> snippets
  const htmlMatches: string[] = [];
  const imgTagRegex = /<img\b[^>]*\bsrc\s*=\s*['"]([^'"]+)['"]/gi;
  let match: RegExpExecArray | null;
  while ((match = imgTagRegex.exec(value)) !== null) {
    const src = match[1]?.trim();
    if (src) htmlMatches.push(src);
  }
  if (htmlMatches.length > 0) {
    return htmlMatches;
  }

  // Split comma-, semicolon-, pipe-, newline-, or space-separated URLs cleanly
  const parts = value
    .split(/,\s*(?=https?:\/\/|images\/)|[\r\n|;]+|\s+(?=https?:\/\/)/i)
    .map((part) => part.trim().replace(/^['"]|['"]$/g, '').trim())
    .filter((part) => part.length > 0);

  return parts;
}

export function extractImageUrls(raw: unknown): string[] {
  const urls: string[] = [];
  const seen = new Set<string>();

  const pushUnique = (candidate: string) => {
    const trimmed = candidate.trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);
    urls.push(trimmed);
  };

  if (Array.isArray(raw)) {
    for (const entry of raw) {
      for (const extracted of extractImageUrls(entry)) {
        pushUnique(extracted);
      }
    }
    return urls;
  }

  if (typeof raw === 'string') {
    for (const extracted of collectUrlsFromText(raw)) {
      pushUnique(extracted);
    }
  }

  return urls;
}

export function extractDirectImageUrl(raw: unknown): string | undefined {
  return extractImageUrls(raw)[0];
}

export function normalizeApiProduct(
  raw: unknown,
  index: number
): AccessoryItem | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const record = raw as ApiProductRaw;
  const rawName = normalizeCatalogLabel(getRecordField(record, ['name', 'title']));

  if (!rawName) {
    return null;
  }

  const rawId = getRecordField(record, ['id']);
  const id =
    rawId !== undefined &&
    rawId !== null &&
    String(rawId).trim().length > 0
      ? String(rawId).trim()
      : `sheet-item-${index + 1}`;

  const category =
    normalizeCatalogLabel(getRecordField(record, ['category', 'cat'])) ||
    'Accessories';
  const subCategory =
    normalizeCatalogLabel(getRecordField(record, ['sub_category', 'subcategory', 'subCategory'])) ||
    undefined;

  const price = parseApiPrice(getRecordField(record, ['price']));

  const galleryImages = extractImageUrls([
    getRecordField(record, [
      'image_url',
      'image',
      'imageUrl',
      'images',
      'gallery',
      'img',
      'photo_url',
      'photo',
    ]),
    getRecordField(record, ['image_2', 'image2', 'image_url_2']),
    getRecordField(record, ['image_3', 'image3', 'image_url_3']),
    getRecordField(record, ['image_4', 'image4', 'image_url_4']),
  ]);
  const image = galleryImages[0];

  const rawDescription = getRecordField(record, ['description', 'desc']);
  const description =
    typeof rawDescription === 'string' && rawDescription.trim().length > 0
      ? rawDescription.trim()
      : rawName;

  const division = inferDivisionFromCategory(category);
  const skuSuffix = id.replace(/[^a-zA-Z0-9-]/g, '').padStart(3, '0');

  return {
    id,
    sku: `MG-${skuSuffix}`,
    division,
    databaseSource: getDatabaseSourceForDivision(division),
    name: rawName,
    category,
    subCategory,
    price,
    material: category,
    finish: 'Atelier Edition',
    stock: 5,
    editionLabel: 'Single Piece',
    dimensions: 'Standard Fit',
    description,
    imageUrl: image,
    galleryImages: galleryImages.length > 0 ? galleryImages : undefined,
  };
}

export function mapApiCatalog(payload: unknown): AccessoryItem[] {
  let rows: unknown[];

  if (Array.isArray(payload)) {
    rows = payload;
  } else if (
    payload &&
    typeof payload === 'object' &&
    Array.isArray((payload as { data?: unknown }).data)
  ) {
    rows = (payload as { data: unknown[] }).data;
  } else if (
    payload &&
    typeof payload === 'object' &&
    Array.isArray((payload as { items?: unknown }).items)
  ) {
    rows = (payload as { items: unknown[] }).items;
  } else {
    throw new Error('Unexpected catalog payload format.');
  }

  const items: AccessoryItem[] = [];
  for (let i = 0; i < rows.length; i += 1) {
    const normalized = normalizeApiProduct(rows[i], i);
    if (normalized) {
      items.push(normalized);
    }
  }
  return items;
}

function collectDistinctCaseInsensitive(values: Array<string | undefined>): string[] {
  const seen = new Map<string, string>();
  for (const val of values) {
    const trimmed = normalizeCatalogLabel(val);
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, trimmed);
    }
  }
  return Array.from(seen.values());
}

export function buildStoreOverview(items: AccessoryItem[]): StoreOverview {
  const menItems = items.filter((item) => item.division === 'men');
  const womenItems = items.filter((item) => item.division === 'women');
  const pochetteItems = items.filter((item) => item.division === 'pochettes');

  return {
    men: {
      databaseName: 'men_accessories_single',
      itemCount: menItems.length,
      categories: collectDistinctCaseInsensitive(menItems.map((item) => item.category)),
      heroImage: 'images/gateway_men_accessories_1796593053207.jpg',
    },
    women: {
      databaseName: 'women_articles_single',
      itemCount: womenItems.length,
      categories: collectDistinctCaseInsensitive(womenItems.map((item) => item.category)),
      heroImage: 'images/gateway_women_articles_1796593052986.jpg',
    },
    pochettes: {
      databaseName: 'pochettes_single',
      itemCount: pochetteItems.length,
      categories: collectDistinctCaseInsensitive(pochetteItems.map((item) => item.category)),
      heroImage: 'images/gateway_mobile_pochettes_1796771549824.jpg',
    },
    promoItems: getPromotionalItems(items),
  };
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export function parseCsvCatalog(csvText: string): AccessoryItem[] {
  const lines = csvText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);
  if (lines.length < 2) {
    return [];
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.trim());
  const rows: Record<string, string>[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const values = parseCsvLine(lines[i]);
    const row: Record<string, string> = {};
    for (let col = 0; col < headers.length; col += 1) {
      const header = headers[col];
      if (header) {
        row[header] = (values[col] ?? '').trim();
      }
    }
    rows.push(row);
  }
  return mapApiCatalog(rows);
}

export async function fetchCatalogFromApi(
  signal?: AbortSignal
): Promise<AccessoryItem[]> {
  const response = await fetch(GOOGLE_SHEETS_API_URL, {
    method: 'GET',
    redirect: 'follow',
    cache: 'no-store',
    signal,
  });

  if (!response.ok) {
    throw new Error(`Catalog request failed (HTTP ${response.status}).`);
  }

  const text = await response.text();
  try {
    const payload: unknown = JSON.parse(text);
    return mapApiCatalog(payload);
  } catch {
    const trimmed = text.trim();
    if (trimmed.includes(',') && trimmed.includes('\n')) {
      return parseCsvCatalog(trimmed);
    }
    throw new Error('Unexpected catalog payload format.');
  }
}
