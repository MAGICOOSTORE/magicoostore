import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStoreOverview,
  extractDirectImageUrl,
  extractImageUrls,
  inferDivisionFromCategory,
  isImgbbPageUrl,
  mapApiCatalog,
  normalizeApiProduct,
  parseApiPrice,
  parseCsvCatalog,
} from './catalogApi';

test('parseApiPrice parses numbers and numeric strings cleanly', () => {
  assert.equal(parseApiPrice(120), 120);
  assert.equal(parseApiPrice('120'), 120);
  assert.equal(parseApiPrice('160 MAD'), 160);
  assert.equal(parseApiPrice('1,250.50'), 1250.5);
  assert.equal(parseApiPrice('99,50'), 99.5);
  assert.equal(parseApiPrice(-20), 0);
  assert.equal(parseApiPrice('invalid'), 0);
  assert.equal(parseApiPrice(null), 0);
});

test('inferDivisionFromCategory maps FEMMES, POCHETTES, and HOMMES/Eyewear correctly', () => {
  assert.equal(inferDivisionFromCategory('FEMMES '), 'women');
  assert.equal(inferDivisionFromCategory('Women Jewelry'), 'women');
  assert.equal(inferDivisionFromCategory('Mobile Pochettes'), 'pochettes');
  assert.equal(inferDivisionFromCategory('Phone Pouches'), 'pochettes');
  assert.equal(inferDivisionFromCategory('Eyewear'), 'men');
  assert.equal(inferDivisionFromCategory('HOMMES'), 'men');
});

test('isImgbbPageUrl distinguishes ibb.co HTML viewer pages from direct i.ibb.co images', () => {
  assert.equal(isImgbbPageUrl('https://ibb.co/nM3DQYRD'), true);
  assert.equal(isImgbbPageUrl(' http://www.ibb.co/nM3DQYRD/ '), true);
  assert.equal(isImgbbPageUrl('https://i.ibb.co/nM3DQYRD/glasses.jpg'), false);
  assert.equal(isImgbbPageUrl('https://example.com/photo.png'), false);
  assert.equal(isImgbbPageUrl(''), false);
});

test('normalizeApiProduct maps exact Google Sheets schema fields including sub_category and trims strings', () => {
  const mapped = normalizeApiProduct(
    {
      id: 1,
      name: '  GLASSES TEST  ',
      price: '120',
      category: 'FEMMES ',
      sub_category: '  glasses  ',
      image: '  https://ibb.co/nM3DQYRD  ',
      description: 'SUN GLASSES TEST',
    },
    0
  );

  assert.ok(mapped);
  assert.equal(mapped.id, '1');
  assert.equal(mapped.name, 'GLASSES TEST');
  assert.equal(mapped.price, 120);
  assert.equal(typeof mapped.price, 'number');
  assert.equal(mapped.category, 'FEMMES');
  assert.equal(mapped.subCategory, 'glasses');
  assert.equal(mapped.division, 'women');
  assert.equal(mapped.imageUrl, 'https://ibb.co/nM3DQYRD');
  assert.equal(mapped.description, 'SUN GLASSES TEST');
  assert.ok(mapped.stock > 0);
});

test('mapApiCatalog parses array payloads and filters invalid entries', () => {
  const catalog = mapApiCatalog([
    {
      id: 1,
      name: 'GLASSES TEST',
      price: 120,
      category: 'FEMMES ',
      sub_category: 'glasses',
      image: 'https://ibb.co/nM3DQYRD',
      description: 'SUN GLASSES TEST',
    },
    {
      id: 2,
      name: '',
      price: 100,
      category: 'Eyewear',
    },
    {
      id: 3,
      name: 'Titanium Aviator',
      price: '180 MAD',
      category: 'Eyewear',
      sub_category: '',
      image: '',
      description: 'Polarized lenses',
    },
  ]);

  assert.equal(catalog.length, 2);
  assert.equal(catalog[0].id, '1');
  assert.equal(catalog[0].subCategory, 'glasses');
  assert.equal(catalog[1].id, '3');
  assert.equal(catalog[1].price, 180);
  assert.equal(catalog[1].subCategory, undefined);
  assert.equal(catalog[1].imageUrl, undefined);
  assert.equal(catalog[1].division, 'men');

  assert.throws(() => mapApiCatalog({ unexpected: true }));
});

test('buildStoreOverview calculates per-division counts and case-insensitive unique categories dynamically', () => {
  const catalog = mapApiCatalog([
    {
      id: 1,
      name: 'GLASSES TEST',
      price: 120,
      category: 'FEMMES ',
      sub_category: 'glasses',
      image: 'https://ibb.co/nM3DQYRD',
      description: 'SUN GLASSES TEST',
    },
    {
      id: 2,
      name: 'RING TEST',
      price: 90,
      category: ' femmes',
      sub_category: 'rings',
      image: 'https://example.com/ring.jpg',
      description: 'Gold ring',
    },
    {
      id: 3,
      name: 'Chrono Eyewear',
      price: 160,
      category: 'Eyewear',
      image: 'https://example.com/eyewear.jpg',
      description: 'Polarized',
    },
  ]);

  const overview = buildStoreOverview(catalog);
  assert.equal(overview.women.itemCount, 2);
  assert.deepEqual(overview.women.categories, ['FEMMES']);
  assert.equal(overview.men.itemCount, 1);
  assert.deepEqual(overview.men.categories, ['Eyewear']);
  assert.equal(overview.pochettes?.itemCount, 0);
});

test('normalizeApiProduct supports image_url column, whitespace trimming, HTML img embed extraction, and CSV parsing', () => {
  const fromImageUrl = normalizeApiProduct(
    {
      id: 2,
      name: 'GLASSES TEST 2',
      price: 190,
      sub_category: 'glasses',
      category: 'FEMMES ',
      ' image_url ': '  https://i.postimg.cc/15Z9xXYG/Whats-App-Image-2026-12-09-at-14-18-12.jpg  ',
      description: 'suntest',
    },
    0
  );
  assert.ok(fromImageUrl);
  assert.equal(
    fromImageUrl.imageUrl,
    'https://i.postimg.cc/15Z9xXYG/Whats-App-Image-2026-12-09-at-14-18-12.jpg'
  );

  assert.equal(
    extractDirectImageUrl(
      "<a href='https://postimg.cc/0MnYWH5Y' target='_blank'><img src=' https://i.postimg.cc/Bb9mvddV/photo.jpg ' border='0'></a>"
    ),
    'https://i.postimg.cc/Bb9mvddV/photo.jpg'
  );

  const csvItems = parseCsvCatalog(
    [
      'id, name , price , category , sub_category , image_url , description ',
      '10, "Luxury Shades" , 250 , FEMMES , glasses , "  https://i.postimg.cc/abc/photo.jpg  " , "Acetate frame"',
    ].join('\n')
  );
  assert.equal(csvItems.length, 1);
  assert.equal(csvItems[0].name, 'Luxury Shades');
  assert.equal(csvItems[0].imageUrl, 'https://i.postimg.cc/abc/photo.jpg');

  const multiUrlItem = normalizeApiProduct(
    {
      id: 1,
      name: 'GLASSES TEST',
      price: 120,
      sub_category: 'glasses',
      category: 'FEMMES ',
      image_url:
        'https://i.postimg.cc/15Z9xXYG/Whats-App-Image-2026-12-09-at-14-18-12.jpg, https://i.postimg.cc/prVyHdsx/Nike-METAL-GEAR-X-eye-jacket-Instagram.jpg',
      description: 'SUN GLASSES TEST',
    },
    0
  );
  assert.ok(multiUrlItem);
  assert.equal(
    multiUrlItem.imageUrl,
    'https://i.postimg.cc/15Z9xXYG/Whats-App-Image-2026-12-09-at-14-18-12.jpg'
  );
  assert.deepEqual(multiUrlItem.galleryImages, [
    'https://i.postimg.cc/15Z9xXYG/Whats-App-Image-2026-12-09-at-14-18-12.jpg',
    'https://i.postimg.cc/prVyHdsx/Nike-METAL-GEAR-X-eye-jacket-Instagram.jpg',
  ]);

  assert.deepEqual(
    extractImageUrls(' https://a.com/1.jpg \n https://a.com/2.jpg | https://a.com/1.jpg '),
    ['https://a.com/1.jpg', 'https://a.com/2.jpg']
  );
});
