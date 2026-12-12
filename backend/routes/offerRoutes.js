const express = require('express');
const SellerOffer = require('../models/SellerOffer');
const Product = require('../models/Product');
const PriceHistory = require('../models/PriceHistory');
const { protect, requireApprovedSeller } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/offers/my - Logged-in seller's listings
router.get('/my', protect, async (req, res) => {
  try {
    if (req.user.role !== 'seller' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Seller role required' });
    }
    const offers = await SellerOffer.find({ sellerId: req.user._id })
      .populate('productId')
      .sort({ updatedAt: -1 });
    res.json({ offers });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch your offers', error: error.message });
  }
});

// POST /api/offers - Add a seller offer to an existing standardized product
router.post('/', protect, requireApprovedSeller, async (req, res) => {
  try {
    const { productId, price, availability, productUrl } = req.body;
    if (!productId || !price || Number(price) <= 0) {
      return res.status(400).json({ message: 'Valid productId and positive price are required' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Standardized product not found' });
    }

    const existingOffer = await SellerOffer.findOne({
      productId,
      sellerId: req.user._id,
    });
    if (existingOffer) {
      return res.status(409).json({
        message: 'You already have an offer for this product. Please update your existing listing instead.',
      });
    }

    const offer = await SellerOffer.create({
      productId,
      sellerId: req.user._id,
      price: Number(price),
      availability: availability || 'Available',
      productUrl: productUrl?.trim() || '',
      updatedAt: new Date(),
    });

    await PriceHistory.create({
      productId,
      sellerOfferId: offer._id,
      sellerId: req.user._id,
      price: Number(price),
    });

    const populated = await SellerOffer.findById(offer._id).populate('productId');
    res.status(201).json({ offer: populated });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create seller offer', error: error.message });
  }
});

// PUT /api/offers/:id - Update price / availability & automatically record PriceHistory on price change
router.put('/:id', protect, requireApprovedSeller, async (req, res) => {
  try {
    const offer = await SellerOffer.findById(req.params.id);
    if (!offer) {
      return res.status(404).json({ message: 'Offer not found' });
    }

    if (String(offer.sellerId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only update your own listings' });
    }

    const { price, availability, productUrl } = req.body;
    const oldPrice = offer.price;
    let priceChanged = false;

    if (price !== undefined && Number(price) > 0) {
      const nextPrice = Number(price);
      if (nextPrice !== oldPrice) {
        priceChanged = true;
      }
      offer.price = nextPrice;
    }

    if (availability) {
      offer.availability = availability;
    }

    if (productUrl !== undefined) {
      offer.productUrl = productUrl.trim();
    }

    offer.updatedAt = new Date();
    await offer.save();

    if (priceChanged) {
      await PriceHistory.create({
        productId: offer.productId,
        sellerOfferId: offer._id,
        sellerId: offer.sellerId,
        price: offer.price,
      });
    }

    const populated = await SellerOffer.findById(offer._id).populate('productId');
    res.json({ offer: populated, priceHistoryRecorded: priceChanged });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update offer', error: error.message });
  }
});

// DELETE /api/offers/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const offer = await SellerOffer.findById(req.params.id);
    if (!offer) {
      return res.status(404).json({ message: 'Offer not found' });
    }

    if (String(offer.sellerId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this listing' });
    }

    await PriceHistory.deleteMany({ sellerOfferId: offer._id });
    await offer.deleteOne();
    res.json({ message: 'Listing deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete offer', error: error.message });
  }
});

module.exports = router;
