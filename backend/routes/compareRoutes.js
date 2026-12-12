const express = require('express');
const Product = require('../models/Product');
const SellerOffer = require('../models/SellerOffer');
const PriceHistory = require('../models/PriceHistory');
const ComparisonHistory = require('../models/ComparisonHistory');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { buildOfferSummary, enrichProductsWithOffers } = require('../utils/priceHelper');

const router = express.Router();

// GET /api/compare/history/my - Customer's comparison history
router.get('/history/my', protect, async (req, res) => {
  try {
    const records = await ComparisonHistory.find({ userId: req.user._id })
      .sort({ comparedAt: -1 })
      .limit(20)
      .populate('productId')
      .lean();

    const validRecords = records.filter((r) => r.productId);
    const enrichedProducts = await enrichProductsWithOffers(
      validRecords.map((r) => r.productId)
    );

    const productMap = new Map(enrichedProducts.map((p) => [String(p._id), p]));
    const history = validRecords.map((r) => ({
      _id: r._id,
      comparedAt: r.comparedAt,
      product: productMap.get(String(r.productId._id)),
    }));

    res.json({ history });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch comparison history', error: error.message });
  }
});

// GET /api/compare/:productId - Full price comparison & history for a product
router.get('/:productId', optionalAuth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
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

    const priceHistory = await PriceHistory.find({ productId: product._id })
      .populate('sellerId', 'name storeName')
      .sort({ recordedAt: 1 })
      .lean();

    // Log comparison for authenticated users (upsert latest timestamp per user & product)
    if (req.user) {
      await ComparisonHistory.findOneAndUpdate(
        { userId: req.user._id, productId: product._id },
        { $set: { comparedAt: new Date() } },
        { upsert: true, new: true }
      );
    }

    const pObj = product.toObject();
    if (pObj.specifications instanceof Map) {
      pObj.specifications = Object.fromEntries(pObj.specifications);
    }

    res.json({
      product: pObj,
      offers: summary.sortedOffers,
      stats: {
        sellerCount: summary.sellerCount,
        cheapestPrice: summary.startingPrice,
        highestPrice: summary.highestPrice,
        averagePrice: summary.averagePrice,
        priceDifference: summary.priceDifference,
        bestSellerName: summary.bestSellerName,
      },
      priceHistory,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load price comparison', error: error.message });
  }
});

module.exports = router;
