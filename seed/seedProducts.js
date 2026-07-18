/**
 * Populates the Products collection with sample data.
 * Run with: npm run seed
 */
require('dotenv').config();
const connectDB = require('../config/db');
const Product = require('../models/Product');
const mongoose = require('mongoose');

const sampleProducts = [
  {
    name: 'Canvas Field Jacket',
    price: 128.0,
    category: 'outerwear',
    image: '/images/products/outerwear.svg',
    description: 'A durable waxed-canvas jacket with a wool-blend lining, built for shoulder-season weather.',
    stock: 24,
    featured: true,
  },
  {
    name: 'Ridge Wool Sweater',
    price: 89.0,
    category: 'knitwear',
    image: '/images/products/knitwear.svg',
    description: 'Chunky-knit merino sweater with a ribbed collar and cuffs.',
    stock: 40,
    featured: true,
  },
  {
    name: 'Selvedge Denim Jeans',
    price: 145.0,
    category: 'bottoms',
    image: '/images/products/bottoms.svg',
    description: 'Straight-fit selvedge denim that softens and fades with wear.',
    stock: 32,
    featured: true,
  },
  {
    name: 'Trail Leather Boots',
    price: 210.0,
    category: 'footwear',
    image: '/images/products/footwear.svg',
    description: 'Full-grain leather boots with a lugged rubber sole for city and trail.',
    stock: 18,
    featured: true,
  },
  {
    name: 'Linen Oxford Shirt',
    price: 68.0,
    category: 'shirts',
    image: '/images/products/shirts.svg',
    description: 'Lightweight linen-cotton oxford with a relaxed collar.',
    stock: 55,
    featured: false,
  },
  {
    name: 'Waxed Canvas Tote',
    price: 54.0,
    category: 'accessories',
    image: '/images/products/accessories.svg',
    description: 'Structured tote in waxed canvas with leather straps and brass hardware.',
    stock: 60,
    featured: true,
  },
  {
    name: 'Ribbed Beanie',
    price: 28.0,
    category: 'accessories',
    image: '/images/products/accessories.svg',
    description: 'Fine-gauge ribbed wool beanie in a folded-cuff silhouette.',
    stock: 75,
    featured: false,
  },
  {
    name: 'Flannel Overshirt',
    price: 74.0,
    category: 'shirts',
    image: '/images/products/shirts.svg',
    description: 'Brushed cotton flannel cut for layering, with chest pockets.',
    stock: 46,
    featured: false,
  },
  {
    name: 'Cargo Utility Pants',
    price: 98.0,
    category: 'bottoms',
    image: '/images/products/bottoms.svg',
    description: 'Tapered cargo pants in a ripstop cotton blend.',
    stock: 37,
    featured: false,
  },
  {
    name: 'Merino Crew Socks (3-pack)',
    price: 22.0,
    category: 'accessories',
    image: '/images/products/accessories.svg',
    description: 'Cushioned merino crew socks, three pairs per pack.',
    stock: 90,
    featured: false,
  },
  {
    name: 'Quilted Vest',
    price: 82.0,
    category: 'outerwear',
    image: '/images/products/outerwear.svg',
    description: 'Lightweight quilted vest with a stand collar and zip pockets.',
    stock: 29,
    featured: false,
  },
  {
    name: 'Suede Chukka Boots',
    price: 165.0,
    category: 'footwear',
    image: '/images/products/footwear.svg',
    description: 'Two-eyelet suede chukkas on a crepe sole.',
    stock: 21,
    featured: false,
  },
];

async function seed() {
  await connectDB();
  await Product.deleteMany({});
  const created = await Product.insertMany(sampleProducts);
  console.log(`[seed] inserted ${created.length} products`);
  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error('[seed] failed:', err);
  process.exit(1);
});
