const express = require("express");
const InventoryItem = require("../models/InventoryItem");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

const STAFF_ROLES = ["admin", "senior_technician", "technician"];
const MANAGER_ROLES = ["admin", "senior_technician"];

// GET /api/inventory — any staff member can view (technicians read-only on the front end)
router.get("/", requireAuth, requireRole(STAFF_ROLES), async (req, res) => {
  const items = await InventoryItem.find().sort({ createdAt: 1 });
  res.json({ items });
});

// POST /api/inventory — admin or senior technician only
router.post("/", requireAuth, requireRole(MANAGER_ROLES), async (req, res) => {
  try {
    const { name, category, supplier, cost, qty } = req.body;
    if (!name || cost === undefined || qty === undefined) {
      return res.status(400).json({ error: "Name, cost, and quantity are required." });
    }
    const item = await InventoryItem.create({ name, category, supplier, cost, qty });
    res.status(201).json({ item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not add the item." });
  }
});

// PUT /api/inventory/:id — admin or senior technician only
router.put("/:id", requireAuth, requireRole(MANAGER_ROLES), async (req, res) => {
  try {
    const { name, category, supplier, cost, qty } = req.body;
    const item = await InventoryItem.findByIdAndUpdate(
      req.params.id,
      { name, category, supplier, cost, qty },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ error: "Item not found." });
    res.json({ item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update the item." });
  }
});

// DELETE /api/inventory/:id — admin or senior technician only
router.delete("/:id", requireAuth, requireRole(MANAGER_ROLES), async (req, res) => {
  const item = await InventoryItem.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ error: "Item not found." });
  res.json({ ok: true });
});

module.exports = router;
