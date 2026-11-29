import { Router } from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { protect, adminOnly } from '../middleware/auth.js';
const router = Router();
router.post('/', protect, async (req,res) => {
  try {
    const { items, shipping } = req.body;
    if (!Array.isArray(items) || !items.length) return res.status(400).json({ message:'Your cart is empty.' });
    if (!shipping?.name || !shipping?.phone || !shipping?.address || !shipping?.city || !shipping?.postalCode)
      return res.status(400).json({ message:'Complete all delivery details.' });
    const normalized = [];
    for (const item of items) {
      const product = await Product.findById(item.product);
      const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));
      if (!product || product.stock < quantity) return res.status(400).json({ message:`Insufficient stock for ${product?.name || 'an item'}.` });
      normalized.push({ product:product._id, name:product.name, image:product.image, price:product.price, quantity });
    }
    const total = normalized.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = await Order.create({ user:req.user._id, items:normalized, shipping, total });
    for (const item of normalized) await Product.findByIdAndUpdate(item.product, { $inc:{ stock:-item.quantity } });
    res.status(201).json(order);
  } catch { res.status(500).json({ message:'Could not place order.' }); }
});
router.get('/mine', protect, async (req,res) => res.json(await Order.find({ user:req.user._id }).sort({ createdAt:-1 })));
router.get('/', protect, adminOnly, async (req,res) => res.json(await Order.find().populate('user','name email').sort({ createdAt:-1 })));
router.patch('/:id/status', protect, adminOnly, async (req,res) => {
  const allowed = ['Placed','Confirmed','Preparing','Out for delivery','Delivered','Cancelled'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message:'Invalid status.' });
  const order = await Order.findByIdAndUpdate(req.params.id,{ status:req.body.status },{ new:true });
  if (!order) return res.status(404).json({ message:'Order not found.' });
  res.json(order);
});
export default router;
