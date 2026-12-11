import fs from 'node:fs';
import path from 'node:path';
import type {
  CheckoutCustomer,
  OrderRecord,
  StoreCollection,
} from '../../src/types/store.ts';
import {
  decrementMenStock,
  getMenAccessoryById,
} from './menAccessoriesDb.ts';
import {
  decrementPochetteStock,
  getPochetteById,
} from './pochettesDb.ts';
import {
  decrementWomenStock,
  getWomenArticleById,
} from './womenArticlesDb.ts';

const DB_DIR = path.resolve(process.cwd(), 'data');
const ORDERS_DB_PATH = path.join(DB_DIR, 'orders.json');

interface IncomingOrderItem {
  id: string;
  division: StoreCollection;
  quantity: number;
}

function readOrders(): OrderRecord[] {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(ORDERS_DB_PATH)) {
    fs.writeFileSync(ORDERS_DB_PATH, JSON.stringify([], null, 2), 'utf8');
    return [];
  }
  const raw = fs.readFileSync(ORDERS_DB_PATH, 'utf8');
  return JSON.parse(raw) as OrderRecord[];
}

export function createOrder(
  customer: CheckoutCustomer,
  requestedItems: IncomingOrderItem[]
): { ok: true; order: OrderRecord } | { ok: false; error: string; status: number } {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    return { ok: false, error: 'Your bag is empty.', status: 400 };
  }

  const resolvedItems: OrderRecord['items'] = [];
  let subtotal = 0;

  for (const entry of requestedItems) {
    const qty = Math.floor(Number(entry.quantity));
    if (!Number.isFinite(qty) || qty <= 0) {
      return { ok: false, error: 'Invalid item quantity.', status: 400 };
    }

    const record =
      entry.division === 'men'
        ? getMenAccessoryById(entry.id)
        : entry.division === 'women'
          ? getWomenArticleById(entry.id)
          : entry.division === 'pochettes'
            ? getPochetteById(entry.id)
            : undefined;

    if (!record) {
      return {
        ok: false,
        error: `Item "${entry.id}" was not found in the ${entry.division} catalog.`,
        status: 404,
      };
    }

    if (record.stock < qty) {
      return {
        ok: false,
        error: `Only ${record.stock} piece(s) left for ${record.name}.`,
        status: 409,
      };
    }

    resolvedItems.push({
      id: record.id,
      sku: record.sku,
      name: record.name,
      division: record.division,
      databaseSource: record.databaseSource,
      unitPrice: record.price,
      quantity: qty,
    });
    subtotal += record.price * qty;
  }

  for (const entry of resolvedItems) {
    const decremented =
      entry.division === 'men'
        ? decrementMenStock(entry.id, entry.quantity)
        : entry.division === 'women'
          ? decrementWomenStock(entry.id, entry.quantity)
          : entry.division === 'pochettes'
            ? decrementPochetteStock(entry.id, entry.quantity)
            : false;
    if (!decremented) {
      return {
        ok: false,
        error: `Could not reserve stock for ${entry.name}.`,
        status: 409,
      };
    }
  }

  const shippingFee = 0;
  const total = subtotal;
  const existingOrders = readOrders();
  const orderNumber = `SR-${1041 + existingOrders.length}`;

  const order: OrderRecord = {
    orderNumber,
    createdAt: new Date().toISOString(),
    customer: {
      fullName: customer.fullName.trim(),
      phone: customer.phone.trim(),
      address: customer.address.trim(),
      city: customer.city.trim(),
    },
    items: resolvedItems,
    subtotal,
    shippingFee,
    total,
    status: 'Confirmed — Preparing Single-Piece Dispatch',
  };

  existingOrders.unshift(order);
  fs.writeFileSync(ORDERS_DB_PATH, JSON.stringify(existingOrders, null, 2), 'utf8');

  return { ok: true, order };
}
