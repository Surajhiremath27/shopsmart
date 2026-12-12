const mongoose = require('mongoose');

const sellerOfferSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [1, 'Price must be greater than 0'],
  },
  availability: {
    type: String,
    enum: ['Available', 'Limited Stock', 'Out of Stock'],
    default: 'Available',
  },
  productUrl: {
    type: String,
    default: '',
    trim: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Prevent duplicate offer records for the same seller and standardized product
sellerOfferSchema.index({ productId: 1, sellerId: 1 }, { unique: true });

module.exports = mongoose.model('SellerOffer', sellerOfferSchema);
