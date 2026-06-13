const router = require('express').Router();
const db = require('../db');
const auth = require('../middleware/auth');

// Get cart
router.get('/', auth, async (req, res) => {
  try {
    let cart = await db.carts.findOne({ userId: req.user.id });
    if (!cart) cart = { items: [] };

    // Enrich with product data
    const enriched = await Promise.all(
      (cart.items || []).map(async item => {
        const product = await db.products.findOne({ _id: item.productId });
        return product ? { ...item, product } : null;
      })
    );

    res.json({ items: enriched.filter(Boolean) });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Add / update item
router.post('/items', auth, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!productId) return res.status(400).json({ error: 'productId required' });

    const product = await db.products.findOne({ _id: productId });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    if (quantity > product.stock) return res.status(400).json({ error: 'Insufficient stock' });

    let cart = await db.carts.findOne({ userId: req.user.id });

    if (!cart) {
      cart = await db.carts.insert({ userId: req.user.id, items: [{ productId, quantity }] });
    } else {
      const idx = cart.items.findIndex(i => i.productId === productId);
      if (idx >= 0) {
        cart.items[idx].quantity = quantity;
      } else {
        cart.items.push({ productId, quantity });
      }
      await db.carts.update({ userId: req.user.id }, { $set: { items: cart.items } });
    }

    res.json({ message: 'Cart updated' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Remove item
router.delete('/items/:productId', auth, async (req, res) => {
  try {
    const cart = await db.carts.findOne({ userId: req.user.id });
    if (!cart) return res.status(404).json({ error: 'Cart not found' });

    const items = cart.items.filter(i => i.productId !== req.params.productId);
    await db.carts.update({ userId: req.user.id }, { $set: { items } });
    res.json({ message: 'Item removed' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Clear cart
router.delete('/', auth, async (req, res) => {
  try {
    await db.carts.update({ userId: req.user.id }, { $set: { items: [] } });
    res.json({ message: 'Cart cleared' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;