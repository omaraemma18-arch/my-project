const express = require("express");
const Booking = require("../models/Booking");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

const STAFF_ROLES = ["admin", "senior_technician", "technician"];

// GET /api/bookings — staff: every booking
router.get("/", requireAuth, requireRole(STAFF_ROLES), async (req, res) => {
  const bookings = await Booking.find().sort({ createdAt: -1 });
  res.json({ bookings });
});

// GET /api/bookings/mine — customer: only their own bookings
router.get("/mine", requireAuth, requireRole(["customer"]), async (req, res) => {
  const bookings = await Booking.find({ customerId: req.user.id }).sort({ createdAt: -1 });
  res.json({ bookings });
});

// POST /api/bookings — customer creates a booking
router.post("/", requireAuth, requireRole(["customer"]), async (req, res) => {
  try {
    const { phone, vehicle, service, message } = req.body;
    if (!service) return res.status(400).json({ error: "Please select a service." });

    const booking = await Booking.create({
      customerId: req.user.id,
      customerName: req.user.name,
      customerEmail: req.user.email,
      phone,
      vehicle,
      service,
      message,
    });
    res.status(201).json({ booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not create the booking." });
  }
});

// PUT /api/bookings/:id — staff updates status
router.put("/:id", requireAuth, requireRole(STAFF_ROLES), async (req, res) => {
  const { status } = req.body;
  const validStatuses = ["Pending", "Confirmed", "Completed", "Cancelled"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: "Invalid status." });
  }
  const booking = await Booking.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!booking) return res.status(404).json({ error: "Booking not found." });
  res.json({ booking });
});

module.exports = router;
