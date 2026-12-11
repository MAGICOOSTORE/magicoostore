import fs from 'node:fs';
import path from 'node:path';
import type { AccessoryItem } from '../../src/types/store.ts';

const DB_DIR = path.resolve(process.cwd(), 'data');
const MEN_DB_PATH = path.join(DB_DIR, 'men_accessories_single.json');

const SEED_MEN_ACCESSORIES: AccessoryItem[] = [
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
    id: 'men-eyewear-01',
    sku: 'SRA-EY-101',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Kuro Minimalist Aviator Sunglasses',
    category: 'Eyewear',
    price: 160,
    material: 'Reinforced Alloy & UV400 Polarized Lenses',
    finish: 'Matte Black / Charcoal Polarized',
    stock: 6,
    editionLabel: 'Single Piece',
    dimensions: '54mm lens · 18mm bridge · 145mm temple',
    description:
      'Precision-crafted aviator silhouette featuring anti-glare polarized lenses, comfortable silicone nose pads, and lightweight alloy temples.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.17.56%20%281%29.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.17.56%20%281%29.jpeg',
    ],
  },
  {
    id: 'men-eyewear-02',
    sku: 'SRA-EY-102',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Atelier Hexagonal Geometric Sunglasses',
    category: 'Eyewear',
    price: 160,
    material: 'Architectural Alloy & Impact-Resistant Polycarbonate',
    finish: 'Brushed Gunmetal / Gradient Smoke',
    stock: 5,
    editionLabel: 'Single Piece',
    dimensions: '52mm lens · 19mm bridge · 142mm temple',
    description:
      'Modern hexagonal geometry with faceted rim profiles, spring-hinged temples, and UV400 solar protection.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.17.56.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.17.56.jpeg',
    ],
  },
  {
    id: 'men-eyewear-03',
    sku: 'SRA-EY-103',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Square Obsidian Contour Sunglasses',
    category: 'Eyewear',
    price: 160,
    material: 'High-Density Acetate & Polarized Mineral Glass',
    finish: 'Gloss Obsidian / Dark Tint',
    stock: 5,
    editionLabel: 'Single Piece',
    dimensions: '53mm lens · 20mm bridge · 145mm temple',
    description:
      'Bold square contour frames with chamfered bridge styling, reinforced core wire, and total UV400 defense.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.17.57%20%281%29.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.17.57%20%281%29.jpeg',
    ],
  },
  {
    id: 'men-eyewear-04',
    sku: 'SRA-EY-104',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Monolith Polarized Navigator Frames',
    category: 'Eyewear',
    price: 160,
    material: 'Ultra-Light Stainless Alloy & Polarized Glass',
    finish: 'Satin Titanium Grey / Neutral Grey',
    stock: 6,
    editionLabel: 'Single Piece',
    dimensions: '55mm lens · 17mm bridge · 144mm temple',
    description:
      'Streamlined dual-bridge navigator frame engineered for crisp optical clarity and balanced everyday weight.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.17.57.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.17.57.jpeg',
    ],
  },
  {
    id: 'men-eyewear-05',
    sku: 'SRA-EY-105',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Vanguard Sport Shield Sunglasses',
    category: 'Eyewear',
    price: 160,
    material: 'Aerodynamic TR90 Polymer & Mirror Lenses',
    finish: 'Matte Carbon / Amber Flash',
    stock: 4,
    editionLabel: 'Single Piece',
    dimensions: '60mm shield · 16mm bridge · 138mm temple',
    description:
      'Dynamic aerodynamic silhouette providing panoramic eye coverage, high contrast optics, and non-slip temple grips.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.17.58.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.17.58.jpeg',
    ],
  },
  {
    id: 'men-eyewear-06',
    sku: 'SRA-EY-106',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Horizon Rimless Polarized Sunglasses',
    category: 'Eyewear',
    price: 160,
    material: 'Milled Stainless Steel & High-Clarity Polycarbonate',
    finish: 'Silver Polish / Gradient Cobalt',
    stock: 5,
    editionLabel: 'Single Piece',
    dimensions: '56mm lens · 16mm bridge · 142mm temple',
    description:
      'Ultra-clean semi-rimless profile with beveled lens borders, micro-screwed hinges, and radiant cobalt reflections.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.17.59.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.17.59.jpeg',
    ],
  },
  {
    id: 'men-eyewear-07',
    sku: 'SRA-EY-107',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Stealth Beveled Square Sunglasses',
    category: 'Eyewear',
    price: 160,
    material: 'Reinforced Eco-Acetate & UV400 Glass',
    finish: 'Midnight Matte / Solid Black Tint',
    stock: 4,
    editionLabel: 'Single Piece',
    dimensions: '52mm lens · 21mm bridge · 145mm temple',
    description:
      'Structured masculine frame with beveled outer angles, subtle temple metal accents, and deep anti-reflective tint.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.00%20%281%29.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.00%20%281%29.jpeg',
    ],
  },
  {
    id: 'men-eyewear-08',
    sku: 'SRA-EY-108',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Travertine Pilot Dual-Bar Sunglasses',
    category: 'Eyewear',
    price: 160,
    material: 'Hand-Brushed Alloy & Polarized Lenses',
    finish: 'Antiqued Gunmetal / Warm Sepia',
    stock: 5,
    editionLabel: 'Single Piece',
    dimensions: '57mm lens · 15mm bridge · 145mm temple',
    description:
      'Heritage teardrop pilot frame with double top bar, adjustable comfort pads, and warm sepia polarized optics.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.00.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.00.jpeg',
    ],
  },
  {
    id: 'men-eyewear-09',
    sku: 'SRA-EY-109',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Chrono Sport Sleek Wrap Frames',
    category: 'Eyewear',
    price: 160,
    material: 'Flexible TR90 & Impact-Proof Lens',
    finish: 'Gloss Onyx / Smoke Polarized',
    stock: 6,
    editionLabel: 'Single Piece',
    dimensions: '62mm lens · 15mm bridge · 135mm temple',
    description:
      'Curved contour wrap frame designed for active sports and driving with peripheral vision clarity and zero glare.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.01.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.01.jpeg',
    ],
  },
  {
    id: 'men-eyewear-10',
    sku: 'SRA-EY-110',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Linear Temple Minimalist Eyewear',
    category: 'Eyewear',
    price: 160,
    material: 'Ultra-Thin Titanium Alloy & UV400 Glass',
    finish: 'Graphite PVD / Dark Emerald Tint',
    stock: 4,
    editionLabel: 'Single Piece',
    dimensions: '51mm lens · 19mm bridge · 145mm temple',
    description:
      'Featherweight linear wireframe with rich dark emerald tint, architectural bridge, and ergonomic tips.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.02.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.02.jpeg',
    ],
  },
  {
    id: 'men-eyewear-11',
    sku: 'SRA-EY-111',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Noir Clubmaster Architectural Frames',
    category: 'Eyewear',
    price: 160,
    material: 'Cellulose Acetate & Milled Metal Rim',
    finish: 'Black Gold / G-15 Green Tint',
    stock: 5,
    editionLabel: 'Single Piece',
    dimensions: '51mm lens · 21mm bridge · 145mm temple',
    description:
      'Iconic browline clubmaster styling updated with architectural beveled brows, gold accents, and G-15 mineral lenses.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.03.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.03.jpeg',
    ],
  },
  {
    id: 'men-eyewear-12',
    sku: 'SRA-EY-112',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Faceted Tortoise Wayfarer Sunglasses',
    category: 'Eyewear',
    price: 160,
    material: 'Mazzucchelli Bio-Acetate & Polarized Glass',
    finish: 'Dark Havana / Brown Gradient',
    stock: 4,
    editionLabel: 'Single Piece',
    dimensions: '52mm lens · 20mm bridge · 145mm temple',
    description:
      'Hand-polished warm Havana tortoise shell acetate with deep brown gradient lenses and custom silver core rivets.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.05.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.05.jpeg',
    ],
  },
  {
    id: 'men-eyewear-13',
    sku: 'SRA-EY-113',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Aero Carbon Fiber Temple Sunglasses',
    category: 'Eyewear',
    price: 160,
    material: 'Real Carbon Fiber & Anodized Aluminum',
    finish: 'Matte Slate / Silver Mirror',
    stock: 5,
    editionLabel: 'Single Piece',
    dimensions: '54mm lens · 18mm bridge · 142mm temple',
    description:
      'High-performance real carbon weave temples coupled with matte aluminum eye rims and silver flash mirror lenses.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.06.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.06.jpeg',
    ],
  },
  {
    id: 'men-eyewear-14',
    sku: 'SRA-EY-114',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Eclipse Octagon Wireframe Glasses',
    category: 'Eyewear',
    price: 160,
    material: 'Sculpted Metal Wire & UV400 Polarized Lenses',
    finish: 'Brushed Bronze / Dark Amber',
    stock: 5,
    editionLabel: 'Single Piece',
    dimensions: '50mm lens · 21mm bridge · 145mm temple',
    description:
      'Geometric octagonal wireframe with etched temple details, warm bronze sheen, and contrast-enhancing amber lenses.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.07.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.07.jpeg',
    ],
  },
  {
    id: 'men-eyewear-15',
    sku: 'SRA-EY-115',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Urban Navigator Flat-Top Frames',
    category: 'Eyewear',
    price: 160,
    material: 'Polycarbonate & Stainless Steel Top Bar',
    finish: 'Deep Charcoal / Polarized Mirror',
    stock: 6,
    editionLabel: 'Single Piece',
    dimensions: '58mm lens · 16mm bridge · 145mm temple',
    description:
      'Bold flat-top browline with mirrored polarized lenses, wide sunshield sides, and matte dark charcoal finish.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.31%20%281%29.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.31%20%281%29.jpeg',
    ],
  },
  {
    id: 'men-eyewear-16',
    sku: 'SRA-EY-116',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Atelier Classic Round Metal Frames',
    category: 'Eyewear',
    price: 160,
    material: 'Precision-Drawn Metal & Optical Mineral Glass',
    finish: 'Polished Platinum / Green Polarized',
    stock: 4,
    editionLabel: 'Single Piece',
    dimensions: '49mm lens · 21mm bridge · 145mm temple',
    description:
      'Timeless round silhouette with coin-edge bridge engraving, platinum finish, and anti-fatigue polarized green glass.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.31%20%282%29.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.31%20%282%29.jpeg',
    ],
  },
  {
    id: 'men-eyewear-17',
    sku: 'SRA-EY-117',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Apex Matte Shield Driving Glasses',
    category: 'Eyewear',
    price: 160,
    material: 'Impact-Resistant TR90 & Polarized Composite',
    finish: 'Matte Gunmetal / Yellow Night-Vision & Day Tint',
    stock: 5,
    editionLabel: 'Single Piece',
    dimensions: '64mm lens · 14mm bridge · 135mm temple',
    description:
      'Engineered for high-glare daytime and night driving clarity, featuring broad wraparound shielding and featherweight construction.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.31%20%283%29.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.31%20%283%29.jpeg',
    ],
  },
  {
    id: 'men-eyewear-18',
    sku: 'SRA-EY-118',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Obsidian Square Beveled Sunglasses',
    category: 'Eyewear',
    price: 160,
    material: 'Triple-Layer Acetate & UV400 Protection',
    finish: 'Satin Obsidian / Gradient Smoke',
    stock: 5,
    editionLabel: 'Single Piece',
    dimensions: '53mm lens · 19mm bridge · 145mm temple',
    description:
      'Architectural square profile with tapered beveled temple arms, smooth barrel hinges, and deep gradient smoke lenses.',
    imageUrl:
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.31.jpeg',
    galleryImages: [
      'https://raw.githubusercontent.com/MAGICOOSTORE/DATA/main/glasses%20160%20dhs/WhatsApp%20Image%202026-12-09%20at%2014.18.31.jpeg',
    ],
  },
  {
    id: 'men-cuff-03',
    sku: 'SRA-MN-103',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Forged Titanium Open Cuff',
    category: 'Wristwear',
    price: 1450,
    originalPrice: 1800,
    material: 'Grade 5 Aerospace Titanium',
    finish: 'Satin Brushed Raw Grey',
    stock: 6,
    editionLabel: 'Single Piece',
    dimensions: '6mm width · 165mm inner circumference',
    description:
      'Precision-milled open torque cuff with chamfered interior edges for effortless all-day wrist comfort.',
    svgVariant: 'cuff',
  },
  {
    id: 'men-wallet-04',
    sku: 'SRA-MN-104',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Pebble Calfskin Slim Cardholder',
    category: 'Leather',
    price: 1200,
    material: 'Full-Grain French Box Calfskin',
    finish: 'Espresso Charcoal',
    stock: 7,
    editionLabel: 'Single Piece',
    dimensions: '102mm × 72mm × 5mm',
    description:
      'Hand-creased five-slot card sleeve with edge-painted seams and RFID-shielded linen lining.',
    svgVariant: 'cardholder',
  },
  {
    id: 'men-ring-05',
    sku: 'SRA-MN-105',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Monolith Chamfered Signet Ring',
    category: 'Rings',
    price: 1650,
    material: '925 Sterling Silver & Rhodium',
    finish: 'Mirror-Bevel Satin Top',
    stock: 3,
    editionLabel: 'Single Piece',
    dimensions: '11mm table · Sizes 8–11',
    description:
      'Low-profile octagonal signet carved from solid hallmarked silver with subtly beveled architectural facets.',
    svgVariant: 'signet-ring',
  },
  {
    id: 'men-cord-06',
    sku: 'SRA-MN-106',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Marine Clasp Braided Wristlet',
    category: 'Wristwear',
    price: 850,
    material: 'Waxed Dyneema Cord & Steel Shackle',
    finish: 'Graphite Slate',
    stock: 8,
    editionLabel: 'Single Piece',
    dimensions: '4mm cord · Adjustable 170–205mm',
    description:
      'Weatherproof double-braid technical cord anchored by a quick-release milled stainless steel hook clasp.',
    svgVariant: 'paracord',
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
  {
    id: 'men-pouch-08',
    sku: 'SRA-MN-108',
    division: 'men',
    databaseSource: 'men_accessories_single',
    name: 'Cognac Saddle Phone Pochette',
    category: 'Phone Pouches',
    price: 1850,
    material: 'Vegetable-Tanned Saddle Calfskin & Gunmetal Steel',
    finish: 'Warm Cognac / Brushed Gunmetal',
    stock: 4,
    editionLabel: 'Single Piece',
    dimensions: '185mm × 110mm × 28mm · Adjustable strap',
    description:
      'Structured vertical phone pochette crafted in smooth saddle calfskin with slim detachable crossbody strap, rear card slip, and anodized clasp.',
    imageUrl: '/src/assets/images/men_cognac_pochette_1796771278292.jpg',
  },
];

function ensureMenDb(): AccessoryItem[] {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(MEN_DB_PATH)) {
    fs.writeFileSync(MEN_DB_PATH, JSON.stringify(SEED_MEN_ACCESSORIES, null, 2), 'utf8');
    return SEED_MEN_ACCESSORIES;
  }
  const raw = fs.readFileSync(MEN_DB_PATH, 'utf8');
  const existing = JSON.parse(raw) as AccessoryItem[];
  const existingIds = new Set(existing.map((item) => item.id));
  const missingSeeds = SEED_MEN_ACCESSORIES.filter((seed) => !existingIds.has(seed.id));
  if (missingSeeds.length > 0) {
    const updated = [...existing, ...missingSeeds];
    fs.writeFileSync(MEN_DB_PATH, JSON.stringify(updated, null, 2), 'utf8');
    return updated;
  }
  return existing;
}

export function getAllMenAccessories(category?: string, query?: string): AccessoryItem[] {
  const items = ensureMenDb();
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

export function getMenAccessoryById(id: string): AccessoryItem | undefined {
  return ensureMenDb().find((item) => item.id === id);
}

export function decrementMenStock(id: string, quantity: number): boolean {
  const items = ensureMenDb();
  const target = items.find((item) => item.id === id);
  if (!target || target.stock < quantity) {
    return false;
  }
  target.stock -= quantity;
  fs.writeFileSync(MEN_DB_PATH, JSON.stringify(items, null, 2), 'utf8');
  return true;
}
