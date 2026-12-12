const SellerOffer = require('../models/SellerOffer');

/**
 * Compute price comparison metrics and sorted offers for a list of products.
 * Prioritizes non-"Out of Stock" offers when selecting the Best Price badge,
 * falling back to the lowest overall offer if every seller is out of stock.
 */
const buildOfferSummary = (offers) => {
  const sorted = [...offers].sort((a, b) => a.price - b.price);

  if (sorted.length === 0) {
    return {
      sortedOffers: [],
      sellerCount: 0,
      startingPrice: null,
      highestPrice: null,
      averagePrice: null,
      priceDifference: 0,
      bestOfferId: null,
      bestSellerName: null,
    };
  }

  const inStockOffers = sorted.filter((o) => o.availability !== 'Out of Stock');
  const bestOffer = inStockOffers.length > 0 ? inStockOffers[0] : sorted[0];

  const prices = sorted.map((o) => o.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const avgPrice = Math.round(prices.reduce((sum, p) => sum + p, 0) / prices.length);

  const enrichedOffers = sorted.map((offer) => {
    const obj = offer.toObject ? offer.toObject() : { ...offer };
    return {
      ...obj,
      isBestPrice: String(obj._id) === String(bestOffer._id),
    };
  });

  const bestSellerObj = bestOffer.sellerId;
  const bestSellerName =
    bestSellerObj && typeof bestSellerObj === 'object'
      ? bestSellerObj.storeName || bestSellerObj.name
      : null;

  return {
    sortedOffers: enrichedOffers,
    sellerCount: sorted.length,
    startingPrice: bestOffer.price,
    lowestListedPrice: minPrice,
    highestPrice: maxPrice,
    averagePrice: avgPrice,
    priceDifference: maxPrice - minPrice,
    bestOfferId: bestOffer._id,
    bestSellerName,
  };
};

const enrichProductsWithOffers = async (products) => {
  if (!products || products.length === 0) return [];

  const productIds = products.map((p) => p._id);
  const offers = await SellerOffer.find({ productId: { $in: productIds } })
    .populate('sellerId', 'name storeName email phone sellerStatus')
    .lean();

  const offersByProduct = new Map();
  for (const offer of offers) {
    // Only show offers from approved sellers (or if seller was seeded/approved)
    if (offer.sellerId && offer.sellerId.sellerStatus && offer.sellerId.sellerStatus !== 'approved') {
      continue;
    }
    const key = String(offer.productId);
    if (!offersByProduct.has(key)) offersByProduct.set(key, []);
    offersByProduct.get(key).push(offer);
  }

  return products.map((product) => {
    const pObj = product.toObject ? product.toObject() : { ...product };
    if (pObj.specifications instanceof Map) {
      pObj.specifications = Object.fromEntries(pObj.specifications);
    }
    const productOffers = offersByProduct.get(String(pObj._id)) || [];
    const summary = buildOfferSummary(productOffers);
    return {
      ...pObj,
      sellerCount: summary.sellerCount,
      startingPrice: summary.startingPrice,
      highestPrice: summary.highestPrice,
      averagePrice: summary.averagePrice,
      priceDifference: summary.priceDifference,
      bestSellerName: summary.bestSellerName,
      offers: summary.sortedOffers,
    };
  });
};

module.exports = { buildOfferSummary, enrichProductsWithOffers };
