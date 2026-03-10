/**
 * Item Service - Microservices Lab 2026
 *
 * Manages inventory items with in-memory storage.
 * Provides CRUD operations for items.
 *
 * Port: 8081
 */

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = process.env.PORT || 8081;

// ─── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(morgan("combined"));

// ─── In-Memory Database ──────────────────────────────────────
// Pre-populated with required initial items
let items = [
  {
    id: uuidv4(),
    name: "Book",
    price: 12.99,
    quantity: 100,
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    name: "Laptop",
    price: 999.99,
    quantity: 50,
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    name: "Phone",
    price: 699.99,
    quantity: 75,
    createdAt: new Date().toISOString(),
  },
];

// ─── Routes ──────────────────────────────────────────────────

/**
 * GET /items
 * Returns all items in the inventory.
 */
app.get("/items", (req, res) => {
  console.log(`[Item Service] Fetching all items. Count: ${items.length}`);
  res.status(200).json({
    success: true,
    count: items.length,
    data: items,
  });
});

/**
 * GET /items/:id
 * Returns a single item by its ID.
 */
app.get("/items/:id", (req, res) => {
  const { id } = req.params;
  console.log(`[Item Service] Fetching item with id: ${id}`);

  const item = items.find((i) => i.id === id);

  if (!item) {
    return res.status(404).json({
      success: false,
      message: `Item with id '${id}' not found`,
    });
  }

  res.status(200).json({
    success: true,
    data: item,
  });
});

/**
 * POST /items
 * Creates a new item in the inventory.
 * Request body: { name: string, price: number, quantity: number }
 */
app.post("/items", (req, res) => {
  const { name, price, quantity } = req.body;

  // Validate required fields
  if (!name || price === undefined || quantity === undefined) {
    return res.status(400).json({
      success: false,
      message:
        "Missing required fields: name, price, and quantity are required",
    });
  }

  const newItem = {
    id: uuidv4(),
    name,
    price: parseFloat(price),
    quantity: parseInt(quantity, 10),
    createdAt: new Date().toISOString(),
  };

  items.push(newItem);
  console.log(
    `[Item Service] Created new item: ${newItem.name} (${newItem.id})`,
  );

  res.status(201).json({
    success: true,
    message: "Item created successfully",
    data: newItem,
  });
});

// ─── Health Check ────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.status(200).json({
    service: "item-service",
    status: "UP",
    timestamp: new Date().toISOString(),
  });
});

// ─── 404 Handler ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// ─── Error Handler ───────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(`[Item Service] Error: ${err.message}`);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: err.message,
  });
});

// ─── Start Server ────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`╔══════════════════════════════════════════╗`);
  console.log(`║   Item Service running on port ${PORT}      ║`);
  console.log(`║   Items pre-loaded: ${items.length}                  ║`);
  console.log(`╚══════════════════════════════════════════╝`);
});

module.exports = app;
