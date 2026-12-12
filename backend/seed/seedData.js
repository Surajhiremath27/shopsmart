const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const SellerOffer = require('../models/SellerOffer');
const PriceHistory = require('../models/PriceHistory');
const Wishlist = require('../models/Wishlist');
const ComparisonHistory = require('../models/ComparisonHistory');

dotenv.config();

const daysAgo = (days) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
};

const seedDatabase = async ({ clearExisting = true } = {}) => {
  if (!clearExisting) {
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      return { skipped: true };
    }
  }

  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    SellerOffer.deleteMany({}),
    PriceHistory.deleteMany({}),
    Wishlist.deleteMany({}),
    ComparisonHistory.deleteMany({}),
  ]);

  // 1. Seed Categories
  const categories = await Category.insertMany([
    {
      name: 'Mobiles',
      slug: 'mobiles',
      description: '5G smartphones, flagship phones, and mobile devices',
      icon: 'Smartphone',
    },
    {
      name: 'Laptops',
      slug: 'laptops',
      description: 'Ultrabooks, gaming laptops, and student notebooks',
      icon: 'Laptop',
    },
    {
      name: 'Electronics',
      slug: 'electronics',
      description: 'Headphones, earbuds, smartwatches, and audio gear',
      icon: 'Headphones',
    },
    {
      name: 'Fashion',
      slug: 'fashion',
      description: 'Sneakers, apparel, watches, and lifestyle essentials',
      icon: 'Shirt',
    },
    {
      name: 'Home Appliances',
      slug: 'home-appliances',
      description: 'Air purifiers, coffee makers, and smart home devices',
      icon: 'Home',
    },
    {
      name: 'Accessories',
      slug: 'accessories',
      description: 'Chargers, power banks, keyboards, and mice',
      icon: 'Cable',
    },
    {
      name: 'Gaming',
      slug: 'gaming',
      description: 'Consoles, controllers, monitors, and gaming peripherals',
      icon: 'Gamepad2',
    },
  ]);

  // 2. Seed Users (use User.create so pre-save password hashing runs)
  const admin = await User.create({
    name: 'Aarav Admin',
    email: 'admin@shopsmart.com',
    password: 'Admin@123',
    role: 'admin',
    phone: '+91 98765 00001',
    sellerStatus: 'approved',
  });

  const customer1 = await User.create({
    name: 'Arjun Sharma',
    email: 'arjun@shopsmart.com',
    password: 'Customer@123',
    role: 'customer',
    phone: '+91 98765 11111',
    sellerStatus: 'approved',
  });

  const customer2 = await User.create({
    name: 'Priya Nair',
    email: 'priya@shopsmart.com',
    password: 'Customer@123',
    role: 'customer',
    phone: '+91 98765 22222',
    sellerStatus: 'approved',
  });

  const sellerA = await User.create({
    name: 'Rohan Verma',
    email: 'techmart@shopsmart.com',
    password: 'Seller@123',
    role: 'seller',
    storeName: 'TechMart India',
    phone: '+91 98111 33333',
    sellerStatus: 'approved',
  });

  const sellerB = await User.create({
    name: 'Sneha Kapoor',
    email: 'metro@shopsmart.com',
    password: 'Seller@123',
    role: 'seller',
    storeName: 'Metro Electronics',
    phone: '+91 98222 44444',
    sellerStatus: 'approved',
  });

  const sellerC = await User.create({
    name: 'Vikram Patel',
    email: 'gadgetzone@shopsmart.com',
    password: 'Seller@123',
    role: 'seller',
    storeName: 'GadgetZone Hub',
    phone: '+91 98333 55555',
    sellerStatus: 'approved',
  });

  const sellerD = await User.create({
    name: 'Ananya Rao',
    email: 'valuehub@shopsmart.com',
    password: 'Seller@123',
    role: 'seller',
    storeName: 'ValueHub Retail',
    phone: '+91 98444 66666',
    sellerStatus: 'approved',
  });

  // Pending seller for Admin approval workflow demonstration
  await User.create({
    name: 'Kabir Mehta',
    email: 'freshdeals@shopsmart.com',
    password: 'Seller@123',
    role: 'seller',
    storeName: 'FreshDeals Store',
    phone: '+91 98555 77777',
    sellerStatus: 'pending',
  });

  // 3. Seed Standardized Products + Multiple Seller Offers + Price History
  const catalogSeed = [
    {
      product: {
        productName: 'Samsung Galaxy S25',
        brand: 'Samsung',
        category: 'Mobiles',
        description:
          'Flagship 5G smartphone featuring a 6.2-inch Dynamic AMOLED 2X 120Hz display, Snapdragon 8 Elite processor, pro-grade 50MP triple camera system, and all-day adaptive battery.',
        specifications: {
          Display: '6.2" FHD+ Dynamic AMOLED 2X (120Hz)',
          Processor: 'Snapdragon 8 Elite',
          RAM: '12 GB',
          Storage: '256 GB',
          Camera: '50MP + 12MP + 10MP Triple Rear',
          Battery: '4000 mAh with 25W Fast Charging',
        },
        image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=700&auto=format&fit=crop&q=80',
        isTrending: true,
        createdBy: admin._id,
        createdAt: daysAgo(45),
      },
      offers: [
        {
          seller: sellerA,
          price: 65000,
          availability: 'Available',
          history: [69999, 68500, 66999, 65000],
        },
        {
          seller: sellerB,
          price: 63999,
          availability: 'Available',
          history: [69999, 67999, 65499, 63999],
        },
        {
          seller: sellerC,
          price: 66500,
          availability: 'Limited Stock',
          history: [70999, 68999, 67200, 66500],
        },
      ],
    },
    {
      product: {
        productName: 'iPhone 16',
        brand: 'Apple',
        category: 'Mobiles',
        description:
          'Apple iPhone 16 with A18 chip, 6.1-inch Super Retina XDR OLED display, Camera Control button, 48MP Fusion camera, and Ceramic Shield front.',
        specifications: {
          Display: '6.1" Super Retina XDR OLED',
          Chip: 'Apple A18 (3nm)',
          Storage: '128 GB',
          Camera: '48MP Fusion + 12MP Ultra Wide',
          OS: 'iOS 18',
          Connectivity: '5G, Wi-Fi 7, USB-C',
        },
        image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=700&auto=format&fit=crop&q=80',
        isTrending: true,
        createdBy: admin._id,
        createdAt: daysAgo(40),
      },
      offers: [
        {
          seller: sellerA,
          price: 74900,
          availability: 'Available',
          history: [79900, 77900, 76500, 74900],
        },
        {
          seller: sellerB,
          price: 76499,
          availability: 'Available',
          history: [79900, 78499, 77000, 76499],
        },
        {
          seller: sellerD,
          price: 73499,
          availability: 'Available',
          history: [78900, 76900, 74999, 73499],
        },
      ],
    },
    {
      product: {
        productName: 'HP Pavilion 15 Laptop',
        brand: 'HP',
        category: 'Laptops',
        description:
          'Thin and light productivity laptop powered by Intel Core i5 13th Gen, 16GB DDR4 RAM, 512GB NVMe SSD, and anti-glare FHD IPS display.',
        specifications: {
          Processor: 'Intel Core i5-1335U (10-Core)',
          RAM: '16 GB DDR4',
          Storage: '512 GB PCIe NVMe SSD',
          Display: '15.6" FHD IPS Anti-Glare',
          Graphics: 'Intel Iris Xe Graphics',
          Weight: '1.75 kg',
        },
        image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=700&auto=format&fit=crop&q=80',
        isTrending: true,
        createdBy: sellerA._id,
        createdAt: daysAgo(35),
      },
      offers: [
        {
          seller: sellerA,
          price: 56990,
          availability: 'Available',
          history: [61990, 59990, 58490, 56990],
        },
        {
          seller: sellerC,
          price: 54750,
          availability: 'Available',
          history: [59990, 57990, 56200, 54750],
        },
        {
          seller: sellerD,
          price: 58200,
          availability: 'Limited Stock',
          history: [62500, 60500, 59000, 58200],
        },
      ],
    },
    {
      product: {
        productName: 'Sony WH-1000XM5 Headphones',
        brand: 'Sony',
        category: 'Electronics',
        description:
          'Industry-leading wireless noise cancelling headphones with 8 microphones, Auto NC Optimizer, crystal clear hands-free calling, and up to 30 hours of battery life.',
        specifications: {
          Type: 'Over-Ear Wireless ANC',
          BatteryLife: 'Up to 30 Hours (ANC On)',
          Bluetooth: 'Bluetooth 5.2 Multipoint',
          Charging: 'USB-C Quick Charge (3 min = 3 hrs)',
          Weight: '250 g',
        },
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&auto=format&fit=crop&q=80',
        isTrending: true,
        createdBy: sellerB._id,
        createdAt: daysAgo(30),
      },
      offers: [
        {
          seller: sellerA,
          price: 26990,
          availability: 'Available',
          history: [29990, 28990, 27490, 26990],
        },
        {
          seller: sellerB,
          price: 24490,
          availability: 'Available',
          history: [29990, 27990, 25990, 24490],
        },
        {
          seller: sellerC,
          price: 25999,
          availability: 'Available',
          history: [28990, 27499, 26499, 25999],
        },
      ],
    },
    {
      product: {
        productName: 'boAt Airdopes 141 Earbuds',
        brand: 'boAt',
        category: 'Electronics',
        description:
          'True wireless stereo earbuds with 42H total playback, ENx environmental noise cancellation, BEAST low-latency mode, and IPX4 water resistance.',
        specifications: {
          Playback: 'Up to 42 Hours Total',
          DriverSize: '8mm Dynamic Drivers',
          Latency: '80ms BEAST Mode',
          WaterResistance: 'IPX4 Splash Resistant',
          Charging: 'ASAP Charge Type-C',
        },
        image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=700&auto=format&fit=crop&q=80',
        isTrending: false,
        createdBy: sellerC._id,
        createdAt: daysAgo(25),
      },
      offers: [
        {
          seller: sellerA,
          price: 1299,
          availability: 'Available',
          history: [1699, 1499, 1399, 1299],
        },
        {
          seller: sellerB,
          price: 1149,
          availability: 'Available',
          history: [1599, 1399, 1249, 1149],
        },
        {
          seller: sellerD,
          price: 1349,
          availability: 'Available',
          history: [1599, 1499, 1399, 1349],
        },
      ],
    },
    {
      product: {
        productName: 'Apple MacBook Air M3',
        brand: 'Apple',
        category: 'Laptops',
        description:
          'Supercharged by the Apple M3 chip, 13.6-inch Liquid Retina display, fanless silent design, MagSafe 3 charging, and up to 18 hours battery life.',
        specifications: {
          Chip: 'Apple M3 8-Core CPU / 8-Core GPU',
          Memory: '16 GB Unified Memory',
          Storage: '256 GB SSD',
          Display: '13.6" Liquid Retina',
          Battery: 'Up to 18 Hours',
        },
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=700&auto=format&fit=crop&q=80',
        isTrending: true,
        createdBy: admin._id,
        createdAt: daysAgo(18),
      },
      offers: [
        {
          seller: sellerA,
          price: 104900,
          availability: 'Available',
          history: [114900, 111900, 108500, 104900],
        },
        {
          seller: sellerC,
          price: 101999,
          availability: 'Available',
          history: [114900, 109900, 104999, 101999],
        },
        {
          seller: sellerD,
          price: 106500,
          availability: 'Out of Stock',
          history: [114900, 110000, 107500, 106500],
        },
      ],
    },
    {
      product: {
        productName: 'Sony PlayStation 5 Slim',
        brand: 'Sony',
        category: 'Gaming',
        description:
          'PlayStation 5 Slim Console (Disc Edition) with 1TB ultra-high-speed SSD, ray tracing, 4K 120Hz output, and DualSense wireless controller.',
        specifications: {
          Storage: '1 TB Custom SSD',
          Resolution: 'Up to 4K 120fps / 8K Support',
          Drive: '4K UHD Blu-ray Disc Drive',
          Controller: 'DualSense Haptic Wireless',
        },
        image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=700&auto=format&fit=crop&q=80',
        isTrending: true,
        createdBy: sellerC._id,
        createdAt: daysAgo(12),
      },
      offers: [
        {
          seller: sellerB,
          price: 49990,
          availability: 'Available',
          history: [54990, 52990, 51490, 49990],
        },
        {
          seller: sellerC,
          price: 48490,
          availability: 'Available',
          history: [54990, 51990, 49990, 48490],
        },
        {
          seller: sellerD,
          price: 51990,
          availability: 'Limited Stock',
          history: [54990, 53500, 52490, 51990],
        },
      ],
    },
    {
      product: {
        productName: 'Nike Air Max Pulse Sneakers',
        brand: 'Nike',
        category: 'Fashion',
        description:
          'Street-ready sneakers combining point-loaded Air cushioning with breathable textile upper and synthetic leather overlays for all-day comfort.',
        specifications: {
          Upper: 'Breathable Mesh & Synthetic Leather',
          Cushioning: 'Point-Loaded Air Unit',
          Outsole: 'Rubber Waffle Traction',
          Fit: 'Regular True-to-Size',
        },
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&auto=format&fit=crop&q=80',
        isTrending: false,
        createdBy: sellerD._id,
        createdAt: daysAgo(8),
      },
      offers: [
        {
          seller: sellerA,
          price: 11495,
          availability: 'Available',
          history: [13995, 12995, 11995, 11495],
        },
        {
          seller: sellerD,
          price: 10299,
          availability: 'Available',
          history: [13995, 12499, 10999, 10299],
        },
      ],
    },
    {
      product: {
        productName: 'Philips Smart Air Purifier AC1715',
        brand: 'Philips',
        category: 'Home Appliances',
        description:
          '360-degree air intake HEPA air purifier that removes 99.97% of allergens, dust, and PM2.5 particles with real-time AQI display.',
        specifications: {
          CoverageArea: 'Up to 380 sq ft',
          CADR: '300 m³/h',
          Filter: '3-Layer NanoProtect HEPA',
          NoiseLevel: '15 dB Sleep Mode',
        },
        image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=700&auto=format&fit=crop&q=80',
        isTrending: false,
        createdBy: sellerB._id,
        createdAt: daysAgo(5),
      },
      offers: [
        {
          seller: sellerB,
          price: 13499,
          availability: 'Available',
          history: [15999, 14999, 13999, 13499],
        },
        {
          seller: sellerD,
          price: 12890,
          availability: 'Available',
          history: [15499, 14299, 13490, 12890],
        },
      ],
    },
    {
      product: {
        productName: 'Logitech MX Master 3S Wireless Mouse',
        brand: 'Logitech',
        category: 'Accessories',
        description:
          'Ergonomic productivity wireless mouse with 8000 DPI Darkfield sensor, quiet clicks, MagSpeed electromagnetic scroll wheel, and multi-device Flow support.',
        specifications: {
          Sensor: '8000 DPI Darkfield Optical',
          Connectivity: 'Logi Bolt USB & Bluetooth',
          Battery: 'Up to 70 Days USB-C Rechargeable',
          Buttons: '7 Customizable Buttons',
        },
        image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=700&auto=format&fit=crop&q=80',
        isTrending: false,
        createdBy: sellerA._id,
        createdAt: daysAgo(2),
      },
      offers: [
        {
          seller: sellerA,
          price: 8995,
          availability: 'Available',
          history: [10995, 9995, 9495, 8995],
        },
        {
          seller: sellerB,
          price: 8450,
          availability: 'Available',
          history: [10495, 9495, 8950, 8450],
        },
        {
          seller: sellerC,
          price: 8799,
          availability: 'Available',
          history: [10495, 9799, 9199, 8799],
        },
      ],
    },
  ];

  const createdProducts = [];
  const historyOffsets = [45, 30, 14, 1];

  for (const item of catalogSeed) {
    const product = await Product.create(item.product);
    createdProducts.push(product);

    for (const offerSpec of item.offers) {
      const offer = await SellerOffer.create({
        productId: product._id,
        sellerId: offerSpec.seller._id,
        price: offerSpec.price,
        availability: offerSpec.availability,
        updatedAt: daysAgo(1),
      });

      const historyDocs = offerSpec.history.map((histPrice, idx) => ({
        productId: product._id,
        sellerOfferId: offer._id,
        sellerId: offerSpec.seller._id,
        price: histPrice,
        recordedAt: daysAgo(historyOffsets[idx] ?? 0),
      }));
      await PriceHistory.insertMany(historyDocs);
    }
  }

  // 4. Seed Wishlist and Comparison History for demo customer
  await Wishlist.create({
    userId: customer1._id,
    productIds: [createdProducts[0]._id, createdProducts[1]._id, createdProducts[3]._id],
  });

  await ComparisonHistory.insertMany([
    { userId: customer1._id, productId: createdProducts[0]._id, comparedAt: daysAgo(3) },
    { userId: customer1._id, productId: createdProducts[1]._id, comparedAt: daysAgo(2) },
    { userId: customer1._id, productId: createdProducts[2]._id, comparedAt: daysAgo(1) },
  ]);

  return {
    skipped: false,
    categories: categories.length,
    products: createdProducts.length,
  };
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      const result = await seedDatabase({ clearExisting: true });
      console.log('Seed completed successfully:', result);
      await mongoose.connection.close();
      process.exit(0);
    } catch (err) {
      console.error('Seed failed:', err);
      process.exit(1);
    }
  })();
}

module.exports = seedDatabase;
