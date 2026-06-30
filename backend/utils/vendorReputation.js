const Order = require('../models/Order');
const Review = require('../models/Review');
const Product = require('../models/Product');

const getVendorReputation = async (vendorId) => {
  try {
    // Total completed orders
    const validOrders = await Order.find({ 
      'orderItems.vendor': vendorId,
      orderStatus: 'Delivered'
    });
    const totalCompletedOrders = validOrders.length;

    // Total products sold
    let totalProductsSold = 0;
    validOrders.forEach(order => {
      order.orderItems.forEach(item => {
        if (item.vendor.toString() === vendorId.toString()) {
          totalProductsSold += item.qty;
        }
      });
    });

    // Average rating
    const products = await Product.find({ vendor: vendorId });
    let totalReviews = 0;
    let sumRatings = 0;
    
    for (const product of products) {
      const reviews = await Review.find({ product: product._id });
      totalReviews += reviews.length;
      sumRatings += reviews.reduce((acc, rev) => acc + rev.rating, 0);
    }
    const averageRating = totalReviews > 0 ? (sumRatings / totalReviews) : 0;

    // Determine Tier (Adjusted thresholds for a new marketplace to make badges achievable)
    if (totalCompletedOrders >= 20 && averageRating >= 4.8 && totalProductsSold >= 100) return 'Diamond';
    if (totalCompletedOrders >= 10 && averageRating >= 4.5 && totalProductsSold >= 50) return 'Gold';
    if (totalCompletedOrders >= 5 && averageRating >= 4.0 && totalProductsSold >= 10) return 'Silver';
    return 'Bronze';
  } catch (error) {
    console.error('Error calculating reputation:', error);
    return 'Bronze';
  }
};

module.exports = getVendorReputation;
