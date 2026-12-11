import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  getAllMenAccessories,
  getMenAccessoryById,
} from './server/db/menAccessoriesDb.ts';
import {
  getAllPochettes,
  getPochetteById,
} from './server/db/pochettesDb.ts';
import {
  getAllWomenArticles,
  getWomenArticleById,
} from './server/db/womenArticlesDb.ts';
import { createOrder } from './server/db/ordersDb.ts';
import type { StoreOverview } from './src/types/store.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json());

  // Overview endpoint aggregating counts from isolated databases
  app.get('/api/stores/overview', (_req, res) => {
    const menItems = getAllMenAccessories();
    const womenItems = getAllWomenArticles();
    const pochetteItems = getAllPochettes();

    const womenPromos = womenItems.filter(
      (item) => typeof item.originalPrice === 'number' && item.originalPrice > item.price
    );
    const menPromos = menItems.filter(
      (item) => typeof item.originalPrice === 'number' && item.originalPrice > item.price
    );
    const promoItems = womenPromos.flatMap((wItem, idx) =>
      menPromos[idx] ? [wItem, menPromos[idx]] : [wItem]
    );
    if (menPromos.length > womenPromos.length) {
      promoItems.push(...menPromos.slice(womenPromos.length));
    }

    const overview: StoreOverview = {
      men: {
        databaseName: 'men_accessories_single',
        itemCount: menItems.length,
        categories: Array.from(new Set(menItems.map((item) => item.category))),
        heroImage: '/src/assets/images/gateway_men_accessories_1796593053207.jpg',
      },
      women: {
        databaseName: 'women_articles_single',
        itemCount: womenItems.length,
        categories: Array.from(new Set(womenItems.map((item) => item.category))),
        heroImage: '/src/assets/images/gateway_women_articles_1796593052986.jpg',
      },
      pochettes: {
        databaseName: 'pochettes_single',
        itemCount: pochetteItems.length,
        categories: Array.from(new Set(pochetteItems.map((item) => item.category))),
        heroImage: '/src/assets/images/gateway_mobile_pochettes_1796771549824.jpg',
      },
      promoItems,
    };

    res.json(overview);
  });

  // Dedicated Men's Accessories Single Database routes
  app.get('/api/men/accessories', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    res.json({
      database: 'men_accessories_single',
      division: 'men',
      items: getAllMenAccessories(category, q),
    });
  });

  app.get('/api/men/accessories/:id', (req, res) => {
    const item = getMenAccessoryById(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Men accessory not found.' });
      return;
    }
    res.json(item);
  });

  // Dedicated Women's Articles Single Database routes
  app.get('/api/women/articles', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    res.json({
      database: 'women_articles_single',
      division: 'women',
      items: getAllWomenArticles(category, q),
    });
  });

  app.get('/api/women/articles/:id', (req, res) => {
    const item = getWomenArticleById(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Women article not found.' });
      return;
    }
    res.json(item);
  });

  // Dedicated Unisex Mobile Pochettes Single Database routes
  app.get('/api/pochettes', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    res.json({
      database: 'pochettes_single',
      division: 'pochettes',
      items: getAllPochettes(q),
    });
  });

  app.get('/api/pochettes/:id', (req, res) => {
    const item = getPochetteById(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Mobile pochette not found.' });
      return;
    }
    res.json(item);
  });

  // Order submission endpoint with validation across isolated DBs
  app.post('/api/orders', (req, res) => {
    const { customer, items } = req.body ?? {};
    if (
      !customer ||
      typeof customer.fullName !== 'string' ||
      typeof customer.phone !== 'string' ||
      typeof customer.address !== 'string' ||
      typeof customer.city !== 'string' ||
      customer.fullName.trim().length < 2 ||
      customer.phone.replace(/\D/g, '').length < 7 ||
      customer.address.trim().length < 5 ||
      customer.city.trim().length < 2
    ) {
      res.status(400).json({ error: 'Please complete all required delivery details.' });
      return;
    }

    const result = createOrder(customer, items);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    res.status(201).json({ order: result.order });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SÉRA server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
