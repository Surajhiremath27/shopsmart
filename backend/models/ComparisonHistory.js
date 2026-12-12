const mongoose = require('mongoose');

const comparisonHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  comparedAt: {
    type: Date,
    default: Date.now,
  },
});

comparisonHistorySchema.index({ userId: 1, comparedAt: -1 });

module.exports = mongoose.model('ComparisonHistory', comparisonHistorySchema);
