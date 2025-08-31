const router = require("express").Router();
const { protect, adminOnly } = require("../middleware/auth");
const Product = require("../models/Product");
const Order = require("../models/Order");

// PRODUCTS
router.get("/products", protect, adminOnly, async (_req, res) => {
  const list = await Product.find().sort({ createdAt: -1 });
  res.json(list);
});

router.post("/products", protect, adminOnly, async (req, res) => {
  const { name, price, image, description, stock } = req.body;
  if (!name || price == null) return res.status(400).json({ message: "Missing fields" });
  const created = await Product.create({ name, price, image, description, stock });
  res.status(201).json(created);
});

router.put("/products/:id", protect, adminOnly, async (req, res) => {
  const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!updated) return res.status(404).json({ message: "Not found" });
  res.json(updated);
});

router.delete("/products/:id", protect, adminOnly, async (req, res) => {
  const deleted = await Product.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: "Not found" });
  res.json({ message: "Deleted" });
});

// ORDERS
router.get("/orders", protect, adminOnly, async (_req, res) => {
  const list = await Order.find().sort({ createdAt: -1 }).populate("user", "name email");
  res.json(list);
});

module.exports = router;
