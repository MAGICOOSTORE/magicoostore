import fs from 'node:fs';
import path from 'node:path';
import type { AccessoryItem } from '../../src/types/store.ts';

const DB_DIR = path.resolve(process.cwd(), 'data');
const POCHETTES_DB_PATH = path.join(DB_DIR, 'pochettes_single.json');

const SEED_POCHETTES: AccessoryItem[] = [];

function ensurePochettesDb(): AccessoryItem[] {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(POCHETTES_DB_PATH)) {
    fs.writeFileSync(
      POCHETTES_DB_PATH,
      JSON.stringify(SEED_POCHETTES, null, 2),
      'utf8'
    );
    return SEED_POCHETTES;
  }
  const raw = fs.readFileSync(POCHETTES_DB_PATH, 'utf8');
  const existing = JSON.parse(raw) as AccessoryItem[];
  let modified = false;
  const synchronized = existing.map((item) => {
    const seed = SEED_POCHETTES.find((s) => s.id === item.id);
    if (
      seed &&
      (seed.name !== item.name ||
        seed.finish !== item.finish ||
        seed.description !== item.description ||
        seed.imageUrl !== item.imageUrl ||
        JSON.stringify(seed.galleryImages) !== JSON.stringify(item.galleryImages))
    ) {
      modified = true;
      return {
        ...item,
        name: seed.name,
        finish: seed.finish,
        description: seed.description,
        imageUrl: seed.imageUrl,
        galleryImages: seed.galleryImages,
      };
    }
    return item;
  });
  const existingIds = new Set(synchronized.map((item) => item.id));
  const missingSeeds = SEED_POCHETTES.filter((seed) => !existingIds.has(seed.id));
  if (missingSeeds.length > 0 || modified) {
    const updated = [...synchronized, ...missingSeeds];
    fs.writeFileSync(POCHETTES_DB_PATH, JSON.stringify(updated, null, 2), 'utf8');
    return updated;
  }
  return synchronized;
}

export function getAllPochettes(query?: string): AccessoryItem[] {
  const items = ensurePochettesDb();
  const q = query?.trim().toLowerCase();
  if (!q) return items;

  return items.filter((item) =>
    [item.name, item.category, item.material, item.finish, item.sku]
      .join(' ')
      .toLowerCase()
      .includes(q)
  );
}

export function getPochetteById(id: string): AccessoryItem | undefined {
  return ensurePochettesDb().find((item) => item.id === id);
}

export function decrementPochetteStock(id: string, quantity: number): boolean {
  const items = ensurePochettesDb();
  const target = items.find((item) => item.id === id);
  if (!target || target.stock < quantity) {
    return false;
  }
  target.stock -= quantity;
  fs.writeFileSync(POCHETTES_DB_PATH, JSON.stringify(items, null, 2), 'utf8');
  return true;
}
