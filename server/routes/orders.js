const router = require('express').Router();
const db = require('../db');
const auth = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

// Place order
router.post('/', auth, async (req, res) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;
    if (!shippingAddress || !paymentMethod)
      return res.status(400).json({ error: 'Shipping address and payment method required' });

    const cart = await db.carts.findOne({ userId: req.user.id });
    if (!cart || !cart.items.length)
      return res.status(400).json({ error: 'Cart is empty' });

    // Build order items with product snapshots
    const orderItems = [];
    let subtotal = 0;

    for (const item of cart.items) {
      const product = await db.products.findOne({ _id: item.productId });
      if (!product) continue;
      if (product.stock < item.quantity)
        return res.status(400).json({ error: `Insufficient stock for ${product.name}` });

      orderItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: item.quantity,
        subtotal: product.price * item.quantity
      });
      subtotal += product.price * item.quantity;

      // Deduct stock
      await db.products.update({ _id: product._id }, { $set: { stock: product.stock - item.quantity } });
    }

    const shipping = subtotal > 50 ? 0 : 9.99;
    const tax = +(subtotal * 0.08).toFixed(2);
    const total = +(subtotal + shipping + tax).toFixed(2);

    const order = await db.orders.insert({
      _id: uuidv4(),
      userId: req.user.id,
      items: orderItems,
      subtotal: +subtotal.toFixed(2),
      shipping,
      tax,
      total,
      shippingAddress,
      paymentMethod,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    });

    // Clear cart
    await db.carts.update({ userId: req.user.id }, { $set: { items: [] } });

    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all orders for user
router.get('/', auth, async (req, res) => {
  try {
    const orders = await db.orders.find({ userId: req.user.id });
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single order
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await db.orders.findOne({ _id: req.params.id, userId: req.user.id });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;