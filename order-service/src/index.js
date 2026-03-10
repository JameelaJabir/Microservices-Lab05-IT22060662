/**
 * Order Service - Microservices Lab 2026
 *
 * Manages customer orders with in-memory storage.
 * Auto-generates order IDs and sets initial status to PENDING.
 *
 * Port: 8082
 */

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = process.env.PORT || 8082;

// ─── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(morgan("combined"));

// ─── In-Memory Database ──────────────────────────────────────
let orders = [];

// ─── Routes ──────────────────────────────────────────────────

/**
 * GET /orders
 * Returns all orders.
 */
app.get("/orders", (req, res) => {
  console.log(`[Order Service] Fetching all orders. Count: ${orders.length}`);
  res.status(200).json({
    success: true,
    count: orders.length,
    data: orders,
  });
});

/**
 * GET /orders/:id
 * Returns a single order by its ID.
 */
app.get("/orders/:id", (req, res) => {
  const { id } = req.params;
  console.log(`[Order Service] Fetching order with id: ${id}`);

  const order = orders.find((o) => o.id === id);

  if (!order) {
    return res.status(404).json({
      success: false,
      message: `Order with id '${id}' not found`,
    });
  }

  res.status(200).json({
    success: true,
    data: order,
  });
});

/**
 * POST /orders
 * Creates a new order.
 * - Auto-generates a unique ID
 * - Sets status to PENDING
 * Request body: { itemName: string, quantity: number, customerName: string }
 */
app.post("/orders", (req, res) => {
  const { itemName, quantity, customerName } = req.body;

  // Validate required fields
  if (!itemName || !quantity || !customerName) {
    return res.status(400).json({
      success: false,
      message:
        "Missing required fields: itemName, quantity, and customerName are required",
    });
  }

  const newOrder = {
    id: uuidv4(), // Auto-generated ID
    itemName,
    quantity: parseInt(quantity, 10),
    customerName,
    status: "PENDING", // Default status is PENDING
    createdAt: new Date().toISOString(),
  };

  orders.push(newOrder);
  console.log(
    `[Order Service] Created new order: ${newOrder.id} | Status: ${newOrder.status}`,
  );

  res.status(201).json({
    success: true,
    message: "Order created successfully",
    data: newOrder,
  });
});

// ─── Health Check ────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.status(200).json({
    service: "order-service",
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
  console.error(`[Order Service] Error: ${err.message}`);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: err.message,
  });
});

// ─── Start Server ────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`╔══════════════════════════════════════════╗`);
  console.log(`║   Order Service running on port ${PORT}     ║`);
  console.log(`║   Ready to accept orders                 ║`);
  console.log(`╚══════════════════════════════════════════╝`);
});

module.exports = app;
