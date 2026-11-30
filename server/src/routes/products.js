import { Router } from "express";
import Product from "../models/Product.js";
import { protect, adminOnly } from "../middleware/auth.js";
const router = Router();
// router.get("/", async (req, res) => {
//   const filter = {};
//   if (req.query.category && req.query.category !== "All")
//     filter.category = req.query.category;
//   if (req.query.search)
//     filter.name = { $regex: req.query.search, $options: "i" };
//   res.json(await Product.find(filter).sort({ featured: -1, createdAt: -1 }));
// });
router.get('/', async (req, res) => {
  try {
    const filter = {};

    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }

    if (req.query.search) {
      filter.name = {
        $regex: req.query.search,
        $options: 'i'
      };
    }

    const products = await Product.find(filter)
      .sort({ featured: -1, createdAt: -1 });

    res.json(products);

  } catch (error) {
    console.error("PRODUCT FETCH ERROR:", error);

    res.status(500).json({
      message: "Could not fetch products",
      error: error.message
    });
  }
});
router.get("/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found." });
  res.json(product);
});
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    res.status(201).json(await Product.create(req.body));
  } catch {
    res.status(400).json({ message: "Invalid product details." });
  }
});
router.put("/:id", protect, adminOnly, async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) return res.status(404).json({ message: "Product not found." });
  res.json(product);
});
router.delete("/:id", protect, adminOnly, async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found." });
  res.json({ message: "Product deleted." });
});
export default router;
