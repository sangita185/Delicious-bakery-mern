import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/auth.js";
const router = Router();
const makeToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const safeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6)
      return res.status(400).json({
        message:
          "Name, email and a password of at least 6 characters are required.",
      });
    if (await User.findOne({ email }))
      return res.status(409).json({ message: "Email is already registered." });
    const user = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 12),
    });
    res.status(201).json({ token: makeToken(user._id), user: safeUser(user) });
  } catch (e) {
    console.error("REGISTRATION ERROR:", e);

    res.status(500).json({
      message: e.message || "Could not create account.",
    });
  }
});
router.post("/login", async (req, res) => {
  const user = await User.findOne({ email: req.body.email?.toLowerCase() });
  if (!user || !(await bcrypt.compare(req.body.password || "", user.password)))
    return res.status(401).json({ message: "Incorrect email or password." });
  res.json({ token: makeToken(user._id), user: safeUser(user) });
});
router.get("/me", protect, (req, res) =>
  res.json({ user: safeUser(req.user) }),
);
router.post("/admin", protect, adminOnly, async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6)
      return res.status(400).json({
        message: "Enter name, email and password (minimum 6 characters).",
      });
    if (await User.findOne({ email }))
      return res.status(409).json({ message: "Email already exists." });
    const user = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 12),
      role: "admin",
    });
    res.status(201).json({ user: safeUser(user) });
  } catch {
    res.status(500).json({ message: "Could not create admin." });
  }
});
export default router;
