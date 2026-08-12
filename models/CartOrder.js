const mongoose = require("mongoose");

const cartOrderLineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    qty: { type: Number, required: true, min: 1 },
    cost: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const cartOrderSchema = new mongoose.Schema(
  {
    techId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    techName: { type: String, required: true },
    techEmail: { type: String, required: true },
    items: { type: [cartOrderLineSchema], required: true },
    total: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["Pending", "Paid"], default: "Pending" },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CartOrder", cartOrderSchema);
