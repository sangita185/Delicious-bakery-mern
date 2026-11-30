import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import Product from "./models/Product.js";
import User from "./models/User.js";
dotenv.config();
await mongoose.connect(process.env.MONGO_URI);
const adminEmail = "admin@deliciousbakery.com";
if (!(await User.findOne({ email: adminEmail }))) {
  await User.create({
    name: "Bakery Admin",
    email: adminEmail,
    password: await bcrypt.hash("Admin@123", 12),
    role: "admin",
  });
}
const products = [
  [
    "Chocolate Truffle Cake",
    "Rich chocolate sponge layered with silky ganache.",
    "Cakes",
    699,
    "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900",
    20,
    true,
  ],
  [
    "Red Velvet Cake",
    "Soft red velvet layers with cream cheese frosting.",
    "Cakes",
    799,
    "https://images.unsplash.com/photo-1586788680434-30d324b2d46f?w=900",
    15,
    true,
  ],
  [
    "Blueberry Cheesecake",
    "Creamy baked cheesecake with blueberry topping.",
    "Desserts",
    249,
    "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=900",
    30,
    true,
  ],
  [
    "Butter Croissant",
    "Flaky, golden and buttery French pastry.",
    "Pastries",
    89,
    "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=900",
    40,
    false,
  ],
  [
    "Cinnamon Roll",
    "Soft roll with cinnamon sugar and vanilla glaze.",
    "Pastries",
    119,
    "https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=900",
    35,
    false,
  ],
  [
    "Chocolate Chip Cookies",
    "Freshly baked cookies with chocolate chunks.",
    "Cookies",
    149,
    "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=900",
    50,
    false,
  ],
  [
    "Strawberry Cupcake",
    "Vanilla cupcake topped with strawberry buttercream.",
    "Cupcakes",
    99,
    "https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=900",
    40,
    false,
  ],
  [
    "Almond Brownie",
    "Dense chocolate brownie with roasted almonds.",
    "Desserts",
    129,
    "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=900",
    25,
    false,
  ],
].map(([name, description, category, price, image, stock, featured]) => ({
  name,
  description,
  category,
  price,
  image,
  stock,
  featured,
}));
if ((await Product.countDocuments()) === 0) await Product.insertMany(products);
console.log("Seed complete. Admin: admin@deliciousbakery.com / Admin@123");
await mongoose.disconnect();