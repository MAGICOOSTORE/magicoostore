import fs from 'node:fs';
import path from 'node:path';
import type { AccessoryItem } from '../../src/types/store.ts';

const DB_DIR = path.resolve(process.cwd(), 'data');
const WOMEN_DB_PATH = path.join(DB_DIR, 'women_articles_single.json');

const SEED_WOMEN_ARTICLES: AccessoryItem[] = [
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
    stock: 5,
    editionLabel: 'Single Article',
    dimensions: '28mm drop · Detachable pearl',
    description:
      'Hand-sculpted organic hoops paired with natural luminous baroque freshwater pearls on secure hinge-post clasps.',
    imageUrl: '/src/assets/images/women_pearl_earrings_1796593053888.jpg',
  },
  {
    id: 'women-clutch-02',
    sku: 'SRA-WM-202',
    division: 'women',
    databaseSource: 'women_articles_single',
    name: 'Ivory Atelier Micro Clutch',
    category: 'Leather Goods',
    price: 3900,
    material: 'Full-Grain Pebble Calfskin & Brass',
    finish: 'Chalk Ivory / Satin Gold',
    stock: 3,
    editionLabel: 'Single Article',
    dimensions: '175mm × 135mm × 60mm',
    description:
      'Structured architectural silhouette crafted in supple pebble leather with a custom faceted geometric turn-lock clasp.',
    imageUrl: '/src/assets/images/women_ivory_clutch_1796593053857.jpg',
  },
  {
    id: 'women-scarf-03',
    sku: 'SRA-WM-203',
    division: 'women',
    databaseSource: 'women_articles_single',
    name: 'Como Mulberry Silk Carré 70',
    category: 'Silk',
    price: 1550,
    originalPrice: 1950,
    material: '100% 16-Momme Mulberry Silk Twill',
    finish: 'Champagne & Slate Border',
    stock: 6,
    editionLabel: 'Single Article',
    dimensions: '70cm × 70cm · Hand-rolled hem',
    description:
      'Lustrous Italian silk twill square woven in Como with hand-rolled edges for neck, wrist, or bag-handle styling.',
    svgVariant: 'silk-scarf',
  },
  {
    id: 'women-cateye-04',
    sku: 'SRA-WM-204',
    division: 'women',
    databaseSource: 'women_articles_single',
    name: 'Sculpted Tortoise Cat-Eye Frames',
    category: 'Eyewear',
    price: 2250,
    material: 'Bio-Acetate & Gold Core Wire',
    finish: 'Amber Havana / Warm Brown Tint',
    stock: 4,
    editionLabel: 'Single Article',
    dimensions: '50mm lens · 19mm bridge · 142mm temple',
    description:
      'Subtly upswept beveled frame crafted from plant-derived acetate with UV400 gradient lenses and five-barrel hinges.',
    svgVariant: 'cat-eye',
  },
  {
    id: 'women-hairpin-05',
    sku: 'SRA-WM-205',
    division: 'women',
    databaseSource: 'women_articles_single',
    name: 'Crescent Brass Chignon Pin',
    category: 'Hair Articles',
    price: 780,
    material: 'Solid Sculpted Brass',
    finish: 'Hand-Burnished Satin Gold',
    stock: 8,
    editionLabel: 'Single Article',
    dimensions: '125mm length · Curved ergonomic tine',
    description:
      'Balanced architectural hair pin shaped to anchor twists and chignons effortlessly without tension.',
    svgVariant: 'hairpin',
  },
  {
    id: 'women-chain-06',
    sku: 'SRA-WM-206',
    division: 'women',
    databaseSource: 'women_articles_single',
    name: 'Liquid Herringbone Wrist Chain',
    category: 'Jewelry',
    price: 1400,
    material: '18k Recycled Gold Vermeil',
    finish: 'Mirror Silk Polish',
    stock: 6,
    editionLabel: 'Single Article',
    dimensions: '4.5mm flat weave · 175mm length',
    description:
      'Fluid flat-linked herringbone chain that drapes softly against the wrist with a concealed box clasp.',
    svgVariant: 'chain-bracelet',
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
    id: 'women-pouch-08',
    sku: 'SRA-WM-208',
    division: 'women',
    databaseSource: 'women_articles_single',
    name: 'Nocturne Oxblood Chain Pochette',
    category: 'Phone Pouches',
    price: 2150,
    material: 'Box Calfskin & Brushed Satin Brass Chain',
    finish: 'Deep Oxblood / Satin Gold',
    stock: 4,
    editionLabel: 'Single Article',
    dimensions: '182mm × 106mm × 26mm · Detachable chain strap',
    description:
      'Sculpted vertical mobile pochette in rich oxblood box calfskin featuring a faceted brushed-gold turn-lock clasp, suede lining, and woven chain strap.',
    imageUrl: '/src/assets/images/women_burgundy_pochette_1796771278159.jpg',
  },
];

function ensureWomenDb(): AccessoryItem[] {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(WOMEN_DB_PATH)) {
    fs.writeFileSync(
      WOMEN_DB_PATH,
      JSON.stringify(SEED_WOMEN_ARTICLES, null, 2),
      'utf8'
    );
    return SEED_WOMEN_ARTICLES;
  }
  const raw = fs.readFileSync(WOMEN_DB_PATH, 'utf8');
  const existing = JSON.parse(raw) as AccessoryItem[];
  const existingIds = new Set(existing.map((item) => item.id));
  const missingSeeds = SEED_WOMEN_ARTICLES.filter((seed) => !existingIds.has(seed.id));
  if (missingSeeds.length > 0) {
    const updated = [...existing, ...missingSeeds];
    fs.writeFileSync(WOMEN_DB_PATH, JSON.stringify(updated, null, 2), 'utf8');
    return updated;
  }
  return existing;
}

export function getAllWomenArticles(category?: string, query?: string): AccessoryItem[] {
  const items = ensureWomenDb();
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

export function getWomenArticleById(id: string): AccessoryItem | undefined {
  return ensureWomenDb().find((item) => item.id === id);
}

export function decrementWomenStock(id: string, quantity: number): boolean {
  const items = ensureWomenDb();
  const target = items.find((item) => item.id === id);
  if (!target || target.stock < quantity) {
    return false;
  }
  target.stock -= quantity;
  fs.writeFileSync(WOMEN_DB_PATH, JSON.stringify(items, null, 2), 'utf8');
  return true;
}
