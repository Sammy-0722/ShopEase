const Datastore = require('nedb-promises');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const dbDir = path.join(__dirname, '../data');
require('fs').mkdirSync(dbDir, { recursive: true });

const db = {
  users: Datastore.create({ filename: path.join(dbDir, 'users.db'), autoload: true }),
  products: Datastore.create({ filename: path.join(dbDir, 'products.db'), autoload: true }),
  orders: Datastore.create({ filename: path.join(dbDir, 'orders.db'), autoload: true }),
  carts: Datastore.create({ filename: path.join(dbDir, 'carts.db'), autoload: true }),
};

// Seed products if empty
async function seedProducts() {
  const count = await db.products.count({});
  if (count > 0) return;

  const products = [
    {
      _id: uuidv4(), name: 'Wireless Noise-Cancelling Headphones',
      price: 89.99, originalPrice: 129.99,
      category: 'Electronics', stock: 45,
      rating: 4.5, reviews: 128,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80',
      description: 'Premium over-ear headphones with active noise cancellation, 30-hour battery life, and crystal-clear sound quality. Perfect for work and travel.',
      badge: 'Sale'
    },
    {
      _id: uuidv4(), name: 'Minimalist Leather Watch',
      price: 149.99, originalPrice: null,
      category: 'Accessories', stock: 20,
      rating: 4.8, reviews: 89,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80',
      description: 'Slim Italian leather strap with Japanese quartz movement. Water resistant up to 50m. A timeless piece for every occasion.',
      badge: 'New'
    },
    {
      _id: uuidv4(), name: 'Ergonomic Office Chair',
      price: 299.99, originalPrice: 399.99,
      category: 'Furniture', stock: 12,
      rating: 4.6, reviews: 215,
      image: 'https://images.unsplash.com/photo-1541558869434-2840d308329a?w=400&q=80',
      description: 'Fully adjustable lumbar support, breathable mesh back, and 4D armrests. Built for long work sessions.',
      badge: 'Sale'
    },
    {
      _id: uuidv4(), name: 'Portable Bluetooth Speaker',
      price: 59.99, originalPrice: null,
      category: 'Electronics', stock: 60,
      rating: 4.3, reviews: 342,
      image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&q=80',
      description: '360° surround sound, IPX7 waterproof, 12-hour playtime. Connect two for stereo mode.',
      badge: null
    },
    {
      _id: uuidv4(), name: 'Stainless Steel Water Bottle',
      price: 34.99, originalPrice: null,
      category: 'Lifestyle', stock: 100,
      rating: 4.7, reviews: 512,
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&q=80',
      description: 'Double-wall vacuum insulation keeps drinks cold 24h, hot 12h. 32oz capacity, BPA-free.',
      badge: 'Bestseller'
    },
    {
      _id: uuidv4(), name: 'Mechanical Keyboard',
      price: 119.99, originalPrice: 159.99,
      category: 'Electronics', stock: 30,
      rating: 4.9, reviews: 178,
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&q=80',
      description: 'TKL layout with Cherry MX Brown switches. Per-key RGB lighting, aluminum frame, PBT keycaps.',
      badge: 'Sale'
    },
    {
      _id: uuidv4(), name: 'Yoga Mat Premium',
      price: 44.99, originalPrice: null,
      category: 'Sports', stock: 75,
      rating: 4.4, reviews: 267,
      image: 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=400&q=80',
      description: 'Non-slip surface, 6mm thick eco-friendly TPE foam. Includes carrying strap. 183x61cm.',
      badge: null
    },
    {
      _id: uuidv4(), name: 'Coffee Grinder – Burr Mill',
      price: 79.99, originalPrice: null,
      category: 'Kitchen', stock: 40,
      rating: 4.6, reviews: 93,
      image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&q=80',
      description: 'Conical burr grinder with 18 grind settings. 200g hopper, quiet motor. For espresso to French press.',
      badge: 'New'
    },
  ];

  await db.products.insert(products);
  console.log('✅ Products seeded');
}

seedProducts();

module.exports = db;