const express = require('express');
const User = require('../models/User');
const Product = require('../models/Product');
const SellerOffer = require('../models/SellerOffer');
const Category = require('../models/Category');
const PriceHistory = require('../models/PriceHistory');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [
      totalUsers,
      customers,
      sellers,
      pendingSellers,
      products,
      offers,
      categories,
      priceUpdates,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'seller' }),
      User.countDocuments({ role: 'seller', sellerStatus: 'pending' }),
      Product.countDocuments(),
      SellerOffer.countDocuments(),
      Category.countDocuments(),
      PriceHistory.countDocuments(),
    ]);

    res.json({
      stats: {
        totalUsers,
        customers,
        sellers,
        pendingSellers,
        products,
        offers,
        categories,
        priceUpdates,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch platform stats', error: error.message });
  }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
});

// PATCH /api/admin/users/:id/seller-status
router.patch('/users/:id/seller-status', async (req, res) => {
  try {
    const { sellerStatus } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(sellerStatus)) {
      return res.status(400).json({ message: 'Invalid seller status' });
    }
    const user = await User.findById(req.params.id).select('-password');
    if (!user || user.role !== 'seller') {
      return res.status(404).json({ message: 'Seller not found' });
    }
    user.sellerStatus = sellerStatus;
    await user.save();
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update seller status', error: error.message });
  }
});

// PATCH /api/admin/users/:id/toggle-active
router.patch('/users/:id/toggle-active', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (String(user._id) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot deactivate your own admin account' });
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update account status', error: error.message });
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (String(user._id) === String(req.user._id)) {
      return res.status(400).json({ message: 'Cannot delete your own admin account' });
    }
    if (user.role === 'seller') {
      const offers = await SellerOffer.find({ sellerId: user._id });
      const offerIds = offers.map((o) => o._id);
      await PriceHistory.deleteMany({ sellerOfferId: { $in: offerIds } });
      await SellerOffer.deleteMany({ sellerId: user._id });
    }
    await user.deleteOne();
    res.json({ message: 'User removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete user', error: error.message });
  }
});

// POST /api/admin/categories
router.post('/categories', async (req, res) => {
  try {
    const { name, description, icon } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ message: 'Category name is required' });
    }
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const exists = await Category.findOne({ $or: [{ name: name.trim() }, { slug }] });
    if (exists) {
      return res.status(400).json({ message: 'Category already exists' });
    }
    const category = await Category.create({
      name: name.trim(),
      slug,
      description: description?.trim() || '',
      icon: icon || 'Tag',
    });
    res.status(201).json({ category });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create category', error: error.message });
  }
});

// DELETE /api/admin/categories/:id
router.delete('/categories/:id', async (req, res) => {
  try {
    const cat = await Category.findByIdAndDelete(req.params.id);
    if (!cat) {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.json({ message: 'Category deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete category', error: error.message });
  }
});

// GET /api/admin/activity - Monitor seller offers & recent price changes
router.get('/activity', async (req, res) => {
  try {
    const [recentOffers, recentPriceChanges] = await Promise.all([
      SellerOffer.find()
        .populate('productId', 'productName brand category')
        .populate('sellerId', 'name storeName email sellerStatus')
        .sort({ updatedAt: -1 })
        .limit(25),
      PriceHistory.find()
        .populate('productId', 'productName brand')
        .populate('sellerId', 'name storeName')
        .sort({ recordedAt: -1 })
        .limit(25),
    ]);

    res.json({ recentOffers, recentPriceChanges });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch seller activity', error: error.message });
  }
});

module.exports = router;
