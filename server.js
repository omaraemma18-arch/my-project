require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");

const authRoutes = require("./routes/auth");
const inventoryRoutes = require("./routes/inventory");
const bookingsRoutes = require("./routes/bookings");
const cartOrdersRoutes = require("./routes/cartOrders");

const app = express();

app.use(cors());
app.use(express.json());

// ---- API routes ----
app.use("/api/auth", authRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/bookings", bookingsRoutes);
app.use("/api/cart-orders", cartOrdersRoutes);

// ---- Serve the front-end (the site is in ../public) ----
const publicDir = path.join(__dirname, "..", "public");
app.use(express.static(publicDir));

// Any non-API route that doesn't match a file falls back to index.html
app.get(/^(?!\/api\/).*/, (req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

const PORT = process.env.PORT || 4000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`OAS Bay server running at http://localhost:${PORT}`);
  });
});
