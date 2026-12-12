const mongoose = require('mongoose');

const priceHistorySchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  sellerOfferId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SellerOffer',
    required: true,
  },
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  price: {
    type: Number,
    required: true,
  },
  recordedAt: {
    type: Date,
    default: Date.now,
  },
});

priceHistorySchema.index({ productId: 1, recordedAt: 1 });

module.exports = mongoose.model('PriceHistory', priceHistorySchema);
