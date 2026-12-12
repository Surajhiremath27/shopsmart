const express = require('express');
const Product = require('../models/Product');
const Category = require('../models/Category');
const SellerOffer = require('../models/SellerOffer');
const PriceHistory = require('../models/PriceHistory');
const { protect, authorize, requireApprovedSeller } = require('../middleware/authMiddleware');
const { enrichProductsWithOffers, buildOfferSummary } = require('../utils/priceHelper');

const router = express.Router();

// GET /api/products/categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean();
    const counts = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [c._id, c.count]));

    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(cat.name) || 0,
    }));
    res.json({ categories: enriched });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch categories', error: error.message });
  }
});

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const { search, category, trending, sort } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (trending === 'true') {
      filter.isTrending = true;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { productName: regex },
        { brand: regex },
        { category: regex },
      ];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    let enriched = await enrichProductsWithOffers(products);

    if (sort === 'price_asc') {
      enriched.sort((a, b) => (a.startingPrice ?? Infinity) - (b.startingPrice ?? Infinity));
    } else if (sort === 'price_desc') {
      enriched.sort((a, b) => (b.startingPrice ?? -1) - (a.startingPrice ?? -1));
    } else if (sort === 'offers') {
      enriched.sort((a, b) => b.sellerCount - a.sellerCount);
    }

    res.json({ products: enriched });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch products', error: error.message });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const offers = await SellerOffer.find({ productId: product._id })
      .populate('sellerId', 'name storeName email phone sellerStatus')
      .lean();

    const approvedOffers = offers.filter(
      (o) => !o.sellerId || o.sellerId.sellerStatus === 'approved'
    );
    const summary = buildOfferSummary(approvedOffers);

    const pObj = product.toObject();
    if (pObj.specifications instanceof Map) {
      pObj.specifications = Object.fromEntries(pObj.specifications);
    }

    res.json({
      product: {
        ...pObj,
        ...summary,
        offers: summary.sortedOffers,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch product details', error: error.message });
  }
});

// POST /api/products (Approved Seller or Admin)
// Creates a standardized product, and optionally attaches the seller's initial offer
router.post('/', protect, requireApprovedSeller, async (req, res) => {
  try {
    const {
      productName,
      brand,
      category,
      description,
      specifications,
      image,
      price,
      availability,
      productUrl,
    } = req.body;

    if (!productName || !brand || !category || !description) {
      return res.status(400).json({
        message: 'Product name, brand, category, and description are required',
      });
    }

    // Prevent creating duplicate standardized products with the same name + brand
    const duplicate = await Product.findOne({
      productName: new RegExp(`^${productName.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
      brand: new RegExp(`^${brand.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    });

    if (duplicate) {
      return res.status(409).json({
        message: `"${duplicate.productName}" already exists in the standardized catalog. Add your seller offer directly to the existing product instead.`,
        existingProductId: duplicate._id,
      });
    }

    const product = await Product.create({
      productName: productName.trim(),
      brand: brand.trim(),
      category: category.trim(),
      description: description.trim(),
      specifications: specifications || {},
      image:
        image?.trim() ||
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&auto=format&fit=crop&q=80',
      createdBy: req.user._id,
    });

    let createdOffer = null;
    if (price !== undefined && price !== null && Number(price) > 0) {
      createdOffer = await SellerOffer.create({
        productId: product._id,
        sellerId: req.user._id,
        price: Number(price),
        availability: availability || 'Available',
        productUrl: productUrl?.trim() || '',
      });

      await PriceHistory.create({
        productId: product._id,
        sellerOfferId: createdOffer._id,
        sellerId: req.user._id,
        price: Number(price),
      });
    }

    res.status(201).json({ product, offer: createdOffer });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create product', error: error.message });
  }
});

// PUT /api/products/:id (Admin)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ product });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update product', error: error.message });
  }
});

// DELETE /api/products/:id (Admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await SellerOffer.deleteMany({ productId: product._id });
    await PriceHistory.deleteMany({ productId: product._id });
    await product.deleteOne();

    res.json({ message: 'Product and associated seller offers removed' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete product', error: error.message });
  }
});

module.exports = router;
