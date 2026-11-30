import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";
dotenv.config();
const app = express();
const origins = "https://delicious-bakery-mern-sg53.vercel.app/"
  .split(",")
  .map((x) => x.trim());
app.use(
  cors({
    origin: (origin, cb) =>
      !origin || origins.includes(origin)
        ? cb(null, true)
        : cb(new Error("Origin not allowed by CORS")),
  }),
);
app.use(express.json({ limit: "2mb" }));
app.use((req, res, next) => {
  console.log("REQUEST:", req.method, req.url);
  next();
});
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "Delicious Bakery API",
    database: mongoose.connection.readyState === 1
      ? "connected"
      : "not connected"
  });
});
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use((err, _req, res, _next) =>
  res.status(500).json({ message: err.message || "Server error" }),
);
const port = 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() =>
    app.listen(port, () =>
      console.log(
        "Connect ho chuka ha ",
        `API running on http://localhost:${port}`,
      ),
    ),
  )
  .catch((err) => {
    console.error(
      "MongoDB connection failed error aa rha h check kro:",
      err.message,
    );
    process.exit(1);
  });
