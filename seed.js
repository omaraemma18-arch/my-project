require("dotenv").config();
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");
const InventoryItem = require("./models/InventoryItem");

const demoUsers = [
  { name: "Admin", email: "admin@oasbay.com", password: "admin123", role: "admin" },
  { name: "Senior Technician", email: "senior@oasbay.com", password: "senior123", role: "senior_technician" },
  { name: "Technician", email: "tech@oasbay.com", password: "tech123", role: "technician" },
];

const seedItems = [
  { name: "Engine Oil 5W-30 (5L)", category: "Engine Oil", supplier: "Total Uganda", cost: 90000, qty: 18 },
  { name: "Gearbox Oil (4L)", category: "Gearbox Oil", supplier: "Total Uganda", cost: 70000, qty: 10 },
  { name: "Brake Fluid DOT 4 (1L)", category: "Brake Fluid", supplier: "AutoParts Kampala", cost: 16000, qty: 14 },
  { name: "Oil Filter", category: "Filters", supplier: "AutoParts Kampala", cost: 18000, qty: 5 },
  { name: "Brake Pads (Front Set)", category: "Brake Pads", supplier: "AutoParts Kampala", cost: 85000, qty: 6 },
  { name: "Brake Pads (Rear Set)", category: "Brake Pads", supplier: "AutoParts Kampala", cost: 75000, qty: 3 },
  { name: "Grease Cartridge", category: "Other", supplier: "Local Supplier", cost: 12000, qty: 20 },
  { name: "Tyre 195/65R15", category: "Tyres", supplier: "Bridgestone Uganda", cost: 280000, qty: 4 },
];

async function seed() {
  await connectDB();

  for (const u of demoUsers) {
    const existing = await User.findOne({ email: u.email });
    if (existing) {
      console.log(`Skipping ${u.email} — already exists.`);
      continue;
    }
    const passwordHash = await bcrypt.hash(u.password, 10);
    await User.create({ name: u.name, email: u.email, passwordHash, role: u.role });
    console.log(`Created user: ${u.email} (${u.role})`);
  }

  const itemCount = await InventoryItem.countDocuments();
  if (itemCount === 0) {
    await InventoryItem.insertMany(seedItems);
    console.log(`Seeded ${seedItems.length} inventory items.`);
  } else {
    console.log("Inventory already has items — skipping seed.");
  }

  console.log("Done.");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
