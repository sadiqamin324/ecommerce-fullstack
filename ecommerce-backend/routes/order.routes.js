const router = require("express").Router();
const { protect, adminOnly } = require("../middleware/auth");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");

// POST /api/orders/checkout
router.post("/checkout", protect, async (req, res) => {
  const { shipping, paymentProvider = "dummy" } = req.body;
  if (!shipping?.fullName || !shipping?.address || !shipping?.city || !shipping?.country || !shipping?.postalCode) {
    return res.status(400).json({ message: "Incomplete shipping details" });
  }

  // accept either raw items (from frontend's localStorage) OR server cart
  let items = [];
  if (Array.isArray(req.body.items) && req.body.items.length) {
    items = req.body.items.map((i) => ({
      product: i.productId,
      name: i.name,
      price: i.price,
      qty: i.qty
    }));
  } else {
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
    if (!cart || cart.items.length === 0) return res.status(400).json({ message: "Cart is empty" });
    items = cart.items.map((i) => ({
      product: i.product._id,
      name: i.product.name,
      price: i.product.price,
      qty: i.qty
    }));
    cart.items = [];
    await cart.save();
  }

  const total = items.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.qty) || 0), 0);

  const order = await Order.create({
    user: req.user._id,
    items,
    shipping,
    total,
    status: "paid",
    paymentInfo: { provider: paymentProvider, reference: "DUMMY-" + Date.now() }
  });

  // best-effort stock decrement
  for (const it of items) {
    if (it.product) await Product.updateOne({ _id: it.product }, { $inc: { stock: -it.qty } });
  }

  res.status(201).json({ message: "Order placed", orderId: order._id });
});

// GET /api/orders/my
router.get("/my", protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

// GET /api/orders/:id
router.get("/:id", protect, async (req, res) => {
  const o = await Order.findById(req.params.id);
  if (!o) return res.status(404).json({ message: "Not found" });
  if (o.user.toString() !== req.user._id.toString() && req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden" });
  res.json(o);
});

// ADMIN (also exposed under /api/admin/orders)
router.get("/", protect, adminOnly, async (_req, res) => {
  const list = await Order.find().sort({ createdAt: -1 }).populate("user", "name email");
  res.json(list);
});

module.exports = router;
