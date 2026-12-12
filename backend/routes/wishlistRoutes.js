const express = require('express');
const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware');
const { enrichProductsWithOffers } = require('../utils/priceHelper');

const router = express.Router();

// GET /api/wishlist
router.get('/', protect, async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ userId: req.user._id }).populate('productIds');
    if (!wishlist) {
      return res.json({ products: [], productIds: [] });
    }

    const validProducts = wishlist.productIds.filter(Boolean);
    const enriched = await enrichProductsWithOffers(validProducts);
    res.json({
      products: enriched,
      productIds: enriched.map((p) => String(p._id)),
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch wishlist', error: error.message });
  }
});

// POST /api/wishlist/:productId - Add or toggle product in wishlist
router.post('/:productId', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    let wishlist = await Wishlist.findOne({ userId: req.user._id });
    if (!wishlist) {
      wishlist = await Wishlist.create({
        userId: req.user._id,
        productIds: [product._id],
      });
      return res.json({ added: true, productIds: wishlist.productIds.map(String) });
    }

    const idx = wishlist.productIds.findIndex(
      (id) => String(id) === String(product._id)
    );
    let added = false;
    if (idx >= 0) {
      wishlist.productIds.splice(idx, 1);
    } else {
      wishlist.productIds.push(product._id);
      added = true;
    }

    await wishlist.save();
    res.json({ added, productIds: wishlist.productIds.map(String) });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update wishlist', error: error.message });
  }
});

// DELETE /api/wishlist/:productId
router.delete('/:productId', protect, async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ userId: req.user._id });
    if (!wishlist) {
      return res.json({ productIds: [] });
    }

    wishlist.productIds = wishlist.productIds.filter(
      (id) => String(id) !== String(req.params.productId)
    );
    await wishlist.save();
    res.json({ productIds: wishlist.productIds.map(String) });
  } catch (error) {
    res.status(500).json({ message: 'Failed to remove from wishlist', error: error.message });
  }
});

module.exports = router;
