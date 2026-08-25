import { db } from '../config/database.js';

console.log('🌱 Starting Database Seeding...');

// Clear existing tables in clean foreign key order
db.exec(`
  DELETE FROM engagement_events;
  DELETE FROM videos;
  DELETE FROM products;
  DELETE FROM sqlite_sequence WHERE name IN ('products', 'videos', 'engagement_events');
`);

// 1. Insert Products
const insertProduct = db.prepare(`
  INSERT INTO products (name, price) VALUES (?, ?)
`);

const productsData = [
  { name: 'Ultra-Comfort Noise Cancelling Headphones', price: 249.99 },
  { name: 'Minimalist Matte Leather Backpack', price: 129.50 },
  { name: 'Ceramic Pour-Over Coffee Dripper Set', price: 44.00 },
  { name: 'Organic Linen Relaxed Overshirt', price: 89.00 },
  { name: 'Mechanical RGB Hot-Swappable Keyboard', price: 165.00 },
  { name: 'Aerodynamic Polarized Sports Sunglasses', price: 78.00 },
  { name: 'Stainless Steel Insulated Hydro Tumbler', price: 34.50 },
  { name: 'Smart Ambient Sunrise Alarm Clock', price: 95.00 },
  { name: 'Wireless MagSafe Fast Charging Pad', price: 49.99 },
  { name: 'Botanical Bergamot & Cedar Candle', price: 28.00 }
];

const productIds = [];
const insertProductsTx = db.transaction((products) => {
  for (const p of products) {
    const info = insertProduct.run(p.name, p.price);
    productIds.push(info.lastInsertRowid);
  }
});
insertProductsTx(productsData);
console.log(`✅ Seeded ${productIds.length} Products`);

// 2. Insert Videos (Shoppable videos linked to products)
const insertVideo = db.prepare(`
  INSERT INTO videos (product_id, title, video_url, thumbnail_url) 
  VALUES (?, ?, ?, ?)
`);

const videosData = [
  {
    productId: productIds[0],
    title: 'Deep Focus & ANC Sound Test',
    video_url: '/videos/headphones.mp4',
    thumbnail_url: '/images/headphones.jpg'
  },
  {
    productId: productIds[1],
    title: 'Daily Commute & Laptop Packing Demo',
    video_url: '/videos/backpack.mp4',
    thumbnail_url: '/images/backpack.jpg'
  },
  {
    productId: productIds[2],
    title: 'Morning Brew: Perfect 3-Min Pour Over',
    video_url: '/videos/coffee.mp4',
    thumbnail_url: '/images/coffee.jpg'
  },
  {
    productId: productIds[3],
    title: 'Spring Outfit Styling Guide 2026',
    video_url: '/videos/apparel.mp4',
    thumbnail_url: '/images/apparel.jpg'
  },
  {
    productId: productIds[4],
    title: 'Thocky Typing Sound ASMR & Switch Review',
    video_url: '/videos/keyboard.mp4',
    thumbnail_url: '/images/keyboard.jpg'
  },
  {
    productId: productIds[5],
    title: 'Trail Run & Water Glare Polarized Test',
    video_url: '/videos/sunglasses.mp4',
    thumbnail_url: '/images/sunglasses.jpg'
  },
  {
    productId: productIds[6],
    title: '24-Hour Ice Retention Challenge',
    video_url: '/videos/tumbler.mp4',
    thumbnail_url: '/images/tumbler.jpg'
  },
  {
    productId: productIds[7],
    title: 'Wake Up Naturally: Sunrise Simulation in Bedroom',
    video_url: '/videos/clock.mp4',
    thumbnail_url: '/images/clock.jpg'
  },
  {
    productId: productIds[8],
    title: 'Desk Setup Tour: Sleek MagSafe Minimalist Dock',
    video_url: '/videos/desk_setup.mp4',
    thumbnail_url: '/images/desk_setup.jpg'
  },
  {
    productId: productIds[9],
    title: 'Unboxing Hand-Poured Soy Aromatherapy Candle',
    video_url: '/videos/candle.mp4',
    thumbnail_url: '/images/candle.jpg'
  }
];

const videoIds = [];
const insertVideosTx = db.transaction((videos) => {
  for (const v of videos) {
    const info = insertVideo.run(v.productId, v.title, v.video_url, v.thumbnail_url);
    videoIds.push(info.lastInsertRowid);
  }
});
insertVideosTx(videosData);
console.log(`✅ Seeded ${videoIds.length} Videos`);

// 3. Insert Engagement Events (Realistic distribution with views > clicks > add_to_cart)
const insertEvent = db.prepare(`
  INSERT INTO engagement_events (video_id, event_type, timestamp) 
  VALUES (?, ?, datetime('now', ?))
`);

const insertEventsTx = db.transaction(() => {
  let totalEvents = 0;

  // Realistic engagement profiles for each video
  const eventDistributions = [
    { views: 420, clicks: 125, carts: 38 },
    { views: 310, clicks: 88, carts: 24 },
    { views: 560, clicks: 195, carts: 72 },
    { views: 680, clicks: 230, carts: 65 },
    { views: 290, clicks: 95, carts: 19 },
    { views: 180, clicks: 45, carts: 9 },
    { views: 440, clicks: 130, carts: 42 },
    { views: 350, clicks: 110, carts: 31 },
    { views: 510, clicks: 170, carts: 53 },
    { views: 220, clicks: 60, carts: 14 }
  ];

  videoIds.forEach((vId, idx) => {
    const dist = eventDistributions[idx] || { views: 100, clicks: 30, carts: 5 };

    // Views
    for (let i = 0; i < dist.views; i++) {
      const offsetMinutes = `-${Math.floor(Math.random() * 10000)} minutes`;
      insertEvent.run(vId, 'view', offsetMinutes);
      totalEvents++;
    }

    // Clicks
    for (let i = 0; i < dist.clicks; i++) {
      const offsetMinutes = `-${Math.floor(Math.random() * 9000)} minutes`;
      insertEvent.run(vId, 'click', offsetMinutes);
      totalEvents++;
    }

    // Add to Carts
    for (let i = 0; i < dist.carts; i++) {
      const offsetMinutes = `-${Math.floor(Math.random() * 8000)} minutes`;
      insertEvent.run(vId, 'add_to_cart', offsetMinutes);
      totalEvents++;
    }
  });

  return totalEvents;
});

const totalEventsCount = insertEventsTx();
console.log(`✅ Seeded ${totalEventsCount} Engagement Events`);
console.log('🎉 Database Seeding Completed Successfully!');
