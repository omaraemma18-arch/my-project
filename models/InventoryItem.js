const mongoose = require("mongoose");

const inventoryItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["Engine Oil", "Gearbox Oil", "Brake Fluid", "Filters", "Brake Pads", "Tyres", "Other"],
      default: "Other",
    },
    supplier: { type: String, default: "" },
    cost: { type: Number, required: true, min: 0 },
    qty: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("InventoryItem", inventoryItemSchema);
