const express = require("express");
const CartOrder = require("../models/CartOrder");
const InventoryItem = require("../models/InventoryItem");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

// GET /api/cart-orders — admin only
router.get("/", requireAuth, requireRole(["admin"]), async (req, res) => {
  const orders = await CartOrder.find().sort({ createdAt: -1 });
  res.json({ orders });
});

// POST /api/cart-orders — a regular technician submits their cart for payment
router.post("/", requireAuth, requireRole(["technician"]), async (req, res) => {
  try {
    const { items } = req.body; // [{ itemId, qty }]
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Cart is empty." });
    }

    // Look up real, current prices server-side — never trust prices from the client.
    const lines = [];
    for (const line of items) {
      const invItem = await InventoryItem.findById(line.itemId);
      if (!invItem) continue;
      lines.push({ name: invItem.name, qty: line.qty, cost: invItem.cost });
    }
    if (lines.length === 0) {
      return res.status(400).json({ error: "None of the cart items were found." });
    }

    const total = lines.reduce((sum, l) => sum + l.qty * l.cost, 0);

    const order = await CartOrder.create({
      techId: req.user.id,
      techName: req.user.name,
      techEmail: req.user.email,
      items: lines,
      total,
    });
    res.status(201).json({ order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not submit the cart." });
  }
});

// PUT /api/cart-orders/:id/issue — admin marks it paid and "issues" the receipt
router.put("/:id/issue", requireAuth, requireRole(["admin"]), async (req, res) => {
  const order = await CartOrder.findByIdAndUpdate(
    req.params.id,
    { status: "Paid", paidAt: new Date() },
    { new: true }
  );
  if (!order) return res.status(404).json({ error: "Order not found." });
  res.json({ order });
});

module.exports = router;
