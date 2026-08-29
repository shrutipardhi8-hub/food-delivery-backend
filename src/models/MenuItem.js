const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('CUSTOMER'), async (req, res) => {
  try {
    const { restaurantId, items, deliveryAddress } = req.body;
    const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const order = await Order.create({
      customer: req.user._id,
      restaurant: restaurantId,
      items,
      totalAmount,
      deliveryAddress
    });
    res.status(201).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/my-orders', protect, authorize('CUSTOMER'), async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).populate('restaurant', 'name address');
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.patch('/:id/status', protect, authorize('RESTAURANT_OWNER', 'ADMIN'), async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;