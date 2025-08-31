const router = require("express").Router();
const Product = require("../models/Product");
const { protect, adminOnly } = require("../middleware/auth");

// Public list + get
router.get("/", async (_req, res) => {
  const list = await Product.find().sort({ createdAt: -1 });
  res.json(list);
});

router.get("/:id", async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ message: "Not found" });
  res.json(p);
});

// Admin CRUD (also mirrored under /api/admin/products)
router.post("/", protect, adminOnly, async (req, res) => {
  const { name, price, image, description, stock } = req.body;
  if (!name || price == null) return res.status(400).json({ message: "Missing fields" });
  const created = await Product.create({ name, price, image, description, stock });
  res.status(201).json(created);
});

router.put("/:id", protect, adminOnly, async (req, res) => {
  const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!updated) return res.status(404).json({ message: "Not found" });
  res.json(updated);
});

router.delete("/:id", protect, adminOnly, async (req, res) => {
  const deleted = await Product.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: "Not found" });
  res.json({ message: "Deleted" });
});

module.exports = router;
